// 量子密钥分发集成
import { QuantumChannel } from '../quantum/channel'

export class QKDServer {
  private channel = new QuantumChannel()
  private keys = new Map<string, Buffer>()

  async generateKeyPair(clientId: string) {
    const key = await this.channel.establishKey()
    this.keys.set(clientId, key)
    return key
  }

  rotateKeys() {
    this.keys.forEach((_, clientId) => {
      this.keys.set(clientId, this.channel.rotateKey())
    })
  }
}