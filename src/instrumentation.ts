export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./server/env').catch((error: Error) => {
      console.error(error.message)
      process.exit(1)
    })
  }
}
