# C++ runtime notices

The compiler assets in `clang/` are distributed unmodified from [@yowasp/clang 22.0.0-git20695-13](https://registry.npmjs.org/@yowasp/clang/-/clang-22.0.0-git20695-13.tgz), maintained by [YoWASP](https://codeberg.org/YoWASP/clang). The archive SHA-512 in base64 is `nNIUdoQKrttdSEvO7gpkgczB1fhRtiWEqxYNJHloD9EBf0HBu1bvcYnkTYTmUacXDItRGTFWnogWKnfSe+04Cg==`. Package metadata, upstream README, and source project license are included beside the assets. The toolchain and sysroot include LLVM, Clang, LLD, compiler-rt, libc++, and libc++abi from the [LLVM project](https://llvm.org/) and [WASI libc](https://github.com/WebAssembly/wasi-libc). See the LLVM, WASI libc, musl, and Cloudlibc license files in this folder.

The five ES modules in `wasi/` are unmodified files from [@bjorn3/browser_wasi_shim 0.4.2](https://registry.npmjs.org/@bjorn3/browser_wasi_shim/-/browser_wasi_shim-0.4.2.tgz), licensed MIT or Apache-2.0. Its archive SHA-512 in base64 is `/iHkCVUG3VbcbmEHn5iIUpIrh7a7WPiwZ3sHy4HZKZzBdSadwdddYDZAII2zBvQYV0Lfi8naZngPCN7WPHI/hA==`. The packaged implementations used here are WASI preview 1 and in-memory file descriptors.

