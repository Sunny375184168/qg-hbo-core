const opentelemetrySDK = require('@opentelemetry/sdk-node');
const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');
// 临时禁用Express自动检测
const instrumentations = getNodeAutoInstrumentations({
    '@opentelemetry/instrumentation-express': {
        enabled: false
    }
});
const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-http');
const { resourceFromAttributes } = require('@opentelemetry/resources');
const { SemanticResourceAttributes } = require('@opentelemetry/semantic-conventions');

module.exports = (serviceName) => {
    const exporter = new OTLPTraceExporter({
        url: process.env.OTLP_ENDPOINT || 'http://localhost:4318/v1/traces'
    });

    const sdk = new opentelemetrySDK.NodeSDK({
        resource: resourceFromAttributes({
            [SemanticResourceAttributes.SERVICE_NAME]: serviceName,
        }),
        traceExporter: exporter,
        instrumentations: [instrumentations]
    });

    sdk.start();
    console.log(`✅ OpenTelemetry tracing enabled for ${serviceName}`);

    return {
        shutdown: async () => {
            await sdk.shutdown();
            console.log('✅ OpenTelemetry tracing stopped');
        }
    };
};