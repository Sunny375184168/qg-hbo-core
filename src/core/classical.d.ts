declare module '../src/core/classical' {
  export interface ClassicalRuntime {
    run(algorithm: string, data: unknown): Promise<unknown>;
    verify(proof: Proof): boolean;
  }

  export interface Proof {
    // 经典验证数据结构
  }
}