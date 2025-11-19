import NetworkSpeed from 'network-speed'

export async function getNetworkUploadSpeed() {
  const testNetworkSpeed = new NetworkSpeed()

  const options = {
    hostname: 'www.google.com',
    port: 80,
    path: '/catchers/544b09b4599c1d0200000289',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    }
  }
  const fileSizeInBytes = 2000000
  const speed = await testNetworkSpeed.checkUploadSpeed(
    options,
    fileSizeInBytes
  )
  return speed.bps
}
