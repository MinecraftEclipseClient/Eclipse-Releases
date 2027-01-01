# Release operations

Run the private Eclipse-Launcher signed release workflow from the reviewed source revision. Supply the exact launcher version and release notes. The workflow embeds the public OAuth application ID, builds with the existing Tauri updater signing key, verifies signatures and upload contents, and creates a GitHub draft. Approve the separate publication job only after checking the draft.

The download URL for every manifest target uses the versioned release tag and the exact basename produced by the bundler. Drafters must never handle private keys in the distribution repository. Publishing requires Contents write permission scoped only to Eclipse-Releases. Reserve the latest public release for the stable launcher channel while it uses the repository-level latest endpoint.

After approval, verify that the unauthenticated stable manifest resolves, names the exact newly published version, and points at the signed Windows package. Test the upgrade using a previous installation configured for the same endpoint and trusted public key. If an older client has no update configuration or a different trust root, distribute the reviewed installer manually first.
