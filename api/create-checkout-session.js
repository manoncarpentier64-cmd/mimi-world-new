
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
)

const PRICE_IDS = {
  plus: 'price_1UiZegPdLWIP4h3dgSBuYqLg',
  ultra: 'price_1UiZfSPdLWIP4h3djRxAXgUU',
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Méthode non autorisée',
    })
  }

  try {
    const authorization = req.headers.authorization

    if (!authorization?.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Connexion requise',
      })
    }

    const token = authorization.slice(7)

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token)

    if (authError || !user) {
      return res.status(401).json({
        error: 'Session invalide',
      })
    }

    const { plan } = req.body || {}
    const priceId = PRICE_IDS[plan]

    if (!priceId) {
      return res.status(400).json({
        error: 'Abonnement invalide',
      })
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      client_reference_id: user.id,
      customer_email: user.email,
      metadata: {
        user_id: user.id,
        plan,
      },
      subscription_data: {
        metadata: {
          user_id: user.id,
          plan,
        },
      },
      success_url: `${process.env.APP_URL}/premium?success=true`,
      cancel_url: `${process.env.APP_URL}/premium?cancelled=true`,
    })

    return res.status(200).json({
      url: session.url,
    })
  } catch (error) {
    console.error('Erreur Stripe:', error.message)

    return res.status(500).json({
      error: 'Impossible de créer le paiement',
    })
  }
}
