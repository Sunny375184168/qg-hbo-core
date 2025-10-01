// 时间序列压缩算法
export function compress(data: any): Buffer {
  const str = JSON.stringify(data)
  // 简单GZIP模拟 - 实际应使用zlib等库
  return Buffer.from(str.length < 100 ? str : str.substring(0, 50) + '...')
}

export function decompress(buf: Buffer): any {
  const str = buf.toString()
  return str.endsWith('...') 
    ? JSON.parse(str.replace('...', '')) 
    : JSON.parse(str)
}