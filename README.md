# CrushPic (formerly CrushPic Pro)

Experimental GitHub Action for shrinking JPEG, PNG and WebP files inside an authorized workspace. Files are replaced only when the result is smaller. Keep originals in version control: JPEG/WebP compression may be lossy, and metadata may be removed. Animated files and hard-linked files are skipped. No guaranteed percentage savings, Marketplace billing, cloud upload or format conversion.

The composite action installs Sharp from npm (direct dependency pinned; transitive lockfile not yet committed) and uses a Linux/bash-compatible runner. Run `npm install` and `npm test` locally. The old bundled dist is not used. Legacy conversion flags fail explicitly. This version has not been published to Marketplace.
