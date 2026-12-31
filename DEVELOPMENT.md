# Development

Keep contact suite measurements in centimetres and reference tracks in metres. Compare the displayed sample frame with the exported peak after every time-step change. Include the strain module in both Contact Examples and the full ZIP.

Keep the modules small enough to reuse on their own. Put renderer-specific work in adapters, use synthetic fixtures to show how a feature behaves, and document what the tool doesn't handle. Don't copy the private Studio, its production assets, or server setup into this repo.

Before changing a slider, test its neutral and both ends together with other controls. For a contact change, test it on two actors so a reset can't leak between them. Use a PR with the project checks passing. Update the changelog before tagging and compare the GitHub ZIPs with the Forge demo files after publishing.
