// Enumeracion Fase 2: modulos cargados y exports TLS/Dart de libflutter/libapp.
const mods = Process.enumerateModules().map((mb) => mb.name);
console.log("MODULOS relevantes:", JSON.stringify(mods.filter((n) => /flutter|libapp|ssl|crypto|boring|gadget/i.test(n))));

for (const name of ["libflutter.so", "libapp.so"]) {
  try {
    const m = Process.getModuleByName(name);
    const exps = m.enumerateExports();
    const tls = exps.filter((e) => /SSL|BIO_|TLS|X509|EVP_/i.test(e.name));
    const dart = exps.filter((e) => /^Dart_/.test(e.name));
    console.log(`${name}: base=${m.base} size=${m.size} exports=${exps.length} tls=${tls.length} dartApi=${dart.length}`);
    tls.slice(0, 80).forEach((e) => console.log(`  TLS ${e.type} ${e.name} @ ${e.address}`));
    dart.slice(0, 15).forEach((e) => console.log(`  DART ${e.name} @ ${e.address}`));
  } catch (e) {
    console.log(`${name}: ERROR ${e}`);
  }
}
console.log("ENUM_DONE");
