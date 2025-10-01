export interface QuantumRuntime {
  execute(circuit: QuantumCircuit): Promise<QuantumResult>;
}

export interface QuantumCircuit {
  gates: QuantumGate[];
  qubits: number;
  errorHandlers?: ErrorHandler[];
}

export interface QuantumResult {
  state: number[];
  fidelity: number;
  errorHandled?: boolean;
}