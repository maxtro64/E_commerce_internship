// FIX: Module-level variable is fine since this is only called client-side.
// Added guard so it never runs on the server.
let razorpayPromise = null

export async function loadRazorpay() {
  if (typeof window === 'undefined') {
    throw new Error('Razorpay can only be loaded in the browser')
  }

  if (razorpayPromise) {
    return razorpayPromise
  }

  razorpayPromise = new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve(window.Razorpay)
      return
    }

    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => {
      if (window.Razorpay) {
        resolve(window.Razorpay)
      } else {
        razorpayPromise = null
        reject(new Error('Razorpay failed to load after script added'))
      }
    }
    script.onerror = () => {
      razorpayPromise = null // allow retry
      reject(new Error('Failed to load Razorpay script. Check internet connection.'))
    }
    document.body.appendChild(script)
  })

  return razorpayPromise
}

export default loadRazorpay