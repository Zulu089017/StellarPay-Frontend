# Security Policy

> **Testnet-stage and unaudited. Do not deposit real assets.**

## Reporting a vulnerability

Do **not** open a public issue or a pull request containing exploit details.

**Preferred:** GitHub private vulnerability reporting:

<https://github.com/Zulu089017/StellarPay-Frontend/security/advisories/new>

**Fallback:** the central policy in
[`StellarPay-Documentation/SECURITY.md`](https://github.com/Zulu089017/StellarPay-Documentation/blob/main/SECURITY.md).

Include the affected page or component, reproduction steps, impact, and any
supporting logs. Do not include private keys or user secrets. We acknowledge
reports within **3 business days**, target a critical fix within **30 days**,
and follow a **90-day coordinated disclosure** window.

## Scope and status

- Testnet only. There is no mainnet deployment.
- The EVM bridge and attester set are not deployed; bridge UI operations are
  disabled until they are configured.
- No external security audit has been performed. Nothing in this repository is
  an audit result.
- Good-faith research against testnet deployments is authorized under a safe
  harbor. Do not disrupt other users, exfiltrate data, or destroy state.

See the central
[security policy](https://github.com/Zulu089017/StellarPay-Documentation/blob/main/SECURITY.md)
and
[threat model](https://github.com/Zulu089017/StellarPay-Documentation/blob/main/security.md)
for the full programme.
