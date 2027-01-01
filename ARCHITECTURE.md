# Distribution architecture

The private launcher builds and verifies the signed Windows package. This repository receives it through GitHub Releases. GitHub's latest endpoint serves discovery, and the launcher verifies the package independently. The public website uses release metadata for download links. Eclipse-Backend does not manage signing trust.
