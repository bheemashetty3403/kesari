## Packages
framer-motion | Page transitions and animations
react-icons | Iconic icons for UI elements
clsx | Utility for conditional classes
tailwind-merge | Utility for merging tailwind classes

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  display: ["var(--font-display)"],
  body: ["var(--font-body)"],
  script: ["var(--font-script)"],
}

Payment Integration:
Razorpay script needs to be loaded dynamically for the checkout process.
The app expects a window.Razorpay object to exist after script load.
