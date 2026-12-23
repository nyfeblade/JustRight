# Security and data handling

This app is intended for a trusted single-user machine. It listens on 127.0.0.1, checks the request host and origin and accepts JSON writes. It has no multi-user authentication. Other local processes and attached agents may access projects. Do not expose the port to the internet or a shared network.

Keep agent adapters and clients trusted. A custom adapter runs with your account’s operating-system permissions. Hosted runs transmit project context to your chosen services. Review their data and billing terms. Use synthetic briefs for testing. Store API keys outside project files. Avoid putting secrets in prompts, terminal logs or issue reports.

For visual reviews with supported providers and the agent bridge the studio can also send locally rendered images of the project artwork, including customer copy, to the selected hosted model. The renderer uses a temporary browser profile and embedded assets. Configure only trusted executables in BRAND_STUDIO_BROWSER. Set it to off before launching to disable attachments.

The default data folder is projects, including previous revisions. Override it using BRAND_STUDIO_DATA. Back up that folder before changing storage. The CLI writes to the directory you choose. Keep private exports outside the repository. Treat exported project JSON as confidential when it contains private inputs.

Report sensitive issues privately via GitHub's security advisory interface when available. Do not put credentials or personal information in public reports.
