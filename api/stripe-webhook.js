
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

export const config = {
  api: {
    bodyParser: false,
  },
}

async function getRawBody(req) {
  const chunks = []

  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  }

  return Buffer.concat(chunks)
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).send('Méthode non autorisée')
  }

  const signature = req.headers['stripe-signature']

  if (!signature) {
    return res.status(400).send('Signature Stripe manquante')
  }

  let event

  try {
    const rawBody = await getRawBody(req)

    event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    )
  } catch (error) {
    console.error('Signature webhook invalide:', error.message)
    return res.status(400).send('Signature invalide')
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object

        if (session.mode !== 'subscription') break

        const userId = session.metadata?.user_id
        const plan = session.metadata?.plan

        if (!userId || !['plus', 'ultra'].includes(plan)) {
          console.error('Métadonnées utilisateur ou plan manquantes')
          break
        }

        const subscription = await stripe.subscriptions.retrieve(
          session.subscription
        )

        const { error } = await supabase
          .from('member_subscriptions')
          .upsert({
            user_id: userId,
            plan,
            status: subscription.status,
            stripe_customer_id: session.customer,
            stripe_subscription_id: subscription.id,
            current_period_end: new Date(
              subscription.current_period_end * 1000
            ).toISOString(),
            updated_at: new Date().toISOString(),
          }, { onConflict: 'user_id' })

        if (error) throw error
        break
      }

      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object

        const { error } = await supabase
          .from('member_subscriptions')
          .update({
            status: subscription.status,
            current_period_end: new Date(
              subscription.current_period_end * 1000
            ).toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('stripe_subscription_id', subscription.id)

        if (error) throw error
        break
      }

      case 'invoice.paid':
      case 'invoice.payment_failed': {
        const invoice = event.data.object
        const subscriptionId =
          typeof invoice.subscription === 'string'
            ? invoice.subscription
            : invoice.subscription?.id

        if (subscriptionId) {
          const subscription = await stripe.subscriptions.retrieve(
            subscriptionId
          )

          const { error } = await supabase
            .from('member_subscriptions')
            .update({
              status: subscription.status,
              current_period_end: new Date(
                subscription.current_period_end * 1000
              ).toISOString(),
              updated_at: new Date().toISOString(),
            })
            .eq('stripe_subscription_id', subscription.id)

          if (error) throw error
        }
        break
      }

      default:
        break
    }

    return res.status(200).json({ received: true })
  } catch (error) {
    console.error('Erreur synchronisation Supabase:', error)
    return res.status(500).json({ error: 'Erreur de synchronisation' })
  }
}
