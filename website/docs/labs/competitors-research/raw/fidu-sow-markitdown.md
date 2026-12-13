Instawards Statement of Work (SOW)
30-Day Scoped Engagement

1. Project & Team Information

Project Name:

Fidu

Builder / Team Name:

Fidu (Alejandro Quesada Ruiz, Santiago Lobo Ulloa)

Primary Contact (Name + Email):   Alejandro Quesada Ruiz / alejandroquesada31@gmail.com

Ambassador Chapter:

Costa Rica

Ambassador Chapter Lead:

Daniela Henao / Laura Estupiñán

Date Submitted:

08/12/2026

Suggested Sprint Start Date:

16/12/2026

2. Instawards Overview & Intent

2.1 Instawards Purpose (for Builder Context)
Instawards are designed to support short, clearly scoped, execution-focused work that helps a
project make tangible progress toward building on Stellar. Instawards are meant to fund
specific, achievable outcomes that can be completed and demonstrated within 30 days or less.

This SOW represents a shared commitment between the Builder and the Ambassador Chapter
Lead on what will be delivered, why it matters, and how success will be verified.

3. Problem Statement & Objective

Problem Being
Addressed

What specific problem,
gap, or blocker is this
Instaward intended to
solve?

Fidu protects rental deposits in Costa Rica. The full
rental flow already works end to end on Stellar
testnet: the deposit is locked in a Trustless Work
escrow that no single party can move, and rent is
paid in USDC directly on Stellar, with Google sign-in
so nobody has to deal with crypto. The next step is
running Fidu on mainnet, and three gaps stand in the
way:
1. Everything is configured for testnet: the escrows,
the multisig settlement accounts, the rent payments
and the wallets, so no real deposit can be protected
yet.
2. A lease can only start from a private invitation.
There is no public catalog of apartments connected
to the lease flow.

Instawards Statement of Work (SOW)
30-Day Scoped Engagement

3. There is no admin console to operate Fidu on
mainnet. Escrow balances, settlement accounts,
worker runs and failed transactions can only be
checked by hand.
Closing these gaps now takes Fidu from a working
testnet product to a production platform on Stellar,
where every lease adds a Trustless Work escrow, a
multisig settlement account and rent payments on
mainnet.

Objective of
This Instaward

In one or two
sentences, what will be
true at the end of 30
days if this Instaward is
successful?

At the end of 30 days, Fidu will run on Stellar
mainnet, with its deposit escrows on Trustless Work,
multisig settlement accounts for every deposit split,
and rent paid in USDC. It will also have a public
apartment marketplace connected to the lease flow,
and an admin console to operate and monitor every
lease and escrow.

Example prompts for builders: What is currently preventing progress? What is unclear,
missing, or unbuilt today? Why is this problem worth solving now?

4. Scope of Work (30-Day Deliverables)

Important guidance: This scope must be achievable within 30 calendar days. If the work feels
larger, it should be reduced or split into more achievable phases.

4.1 In-Scope Deliverables

Deliverable

Description (What will be built or produced?)

Why this matters

Deliverable 1  Mainnet Migration

●  Migrate the Trustless Work escrow integration to

mainnet: deploy, fund, release, dispute and resolve

●  Create the mainnet keys and the multisig

settlement accounts that sign every deposit split

●  Move lease agreements, rent history and claim

evidence to the production database, storing the
transaction hash of every payment and the hash of
every evidence file

●  Rent payments in USDC sent directly on Stellar,
verified on mainnet by amount, destination and
transaction hash

Mainnet is where a deposit is
truly protected. Every movement
of money stays on Stellar: the
deposit in a Trustless Work
escrow, splits signed by multisig
settlement accounts, and rent
paid in USDC.
Keeping lease records in the
database lets Fidu launch on
mainnet without deploying a
custom contract, while every
payment can still be verified on

Instawards Statement of Work (SOW)
30-Day Scoped Engagement

●

Integrate Privy embedded wallets for Google sign-
in, signing escrow transactions and payments, with
Fidu covering network fees

Stellar Expert through its
transaction hash.

●  Deploy the production app, backend and

automated worker on mainnet, and test the full
lease cycle end to end

Deliverable 2  Apartment Marketplace

●  Listing publishing flow from a registered apartment:
photos, location, rent, deposit and lease rules
●  Public marketplace page with search and filters by

location, price and move-in date

●  Listing page that shows the lease rules and that

the deposit is protected in escrow

●  Request-to-rent flow with Google sign-in (Privy) or
a Stellar wallet that turns an accepted request into
a lease with its deposit escrow on mainnet
●  Listing and request management dashboard

Deliverable 3
(optional)

Admin Console
●  Admin access restricted by role, with a wallet-

signed session

●  Overview of every lease and its escrow, with

balances and status read directly from mainnet
●  Settlement account signers and the balances of
the platform's sponsor and worker accounts
●  Log of worker runs and failed transactions, with

alerts

●  Reconciliation check that compares each escrow
balance on mainnet with the lease state in the
database

Today a lease can only start from
a private invitation. A public
marketplace connected to the
lease flow creates a second
entry point to Fidu.
Every lease started from a listing
runs on the same Trustless Work
escrow and settlement flow, for
both web2 sign-in and Stellar
wallets.

Running deposits on mainnet
requires full visibility. The
console shows in one place the
state of every lease, escrow and
settlement account, read directly
from the chain.
It flags any mismatch or failed
transaction, so the team can act
before it becomes a problem.

Out-of-Scope (Explicitly Not Included)
List anything that might be assumed but is not included in this Instaward scope.

●  Card and cash on-ramps in production (MoonPay,

MoneyGram)

●  Yield on deposits held in escrow
●  Native mobile app (Fidu is a mobile-first web app)

4.2 Deliverable-Aligned Budget Request

Requested Budget Amount

Rationale for Budget Request

$5,000 in XLM

Deliverable 1: Mainnet Migration
Fixed Fee: USD 2,250

Instawards Statement of Work (SOW)
30-Day Scoped Engagement

Approx. Total Engineering Hours: 75 hours
Stellar / Backend Engineer (35 hours)
●  Move lease records to the production

database schema (10 h)

●  On-chain verification of rent payments:

amount, destination and transaction hash (8
h)

●  Set up mainnet keys and multisig settlement

accounts (8 h)

●  Security tests of the escrow and settlement

flows: key separation and signer weights (6 h)

●  Test the full lease cycle on mainnet (3 h)
Full-Stack Developers (2 combined) (40 hours)
●  Migrate the Trustless Work escrow integration

to mainnet (12 h)
Integrate Privy embedded wallets (12 h)

●
●  Fee sponsorship on mainnet (6 h)
●  Production deployment of the app, backend

and worker (10 h)

Deliverable 2: Apartment Marketplace
Fixed Fee: USD 1,500
Approx. Total Engineering Hours: 50 hours
Full-Stack Developers (2 combined) (50 hours)
●  Listing data model and endpoints (10 h)
●  Listing publishing flow (8 h)
●  Public marketplace page with search and

filters (12 h)
●  Listing page (6 h)
●  Request-to-rent flow into a lease with its

escrow (10 h)

●  QA on mobile and desktop (4 h)

Deliverable 3: Admin Console
Fixed Fee: USD 900
Approx. Total Engineering Hours: 30 hours
Full-Stack Developers (2 combined) (30 hours)
●  Role-restricted admin access (4 h)
●  Lease and escrow overview read from

mainnet (8 h)

●  Settlement signers and platform account

balances (4 h)

●  Worker runs and failed transactions log with

alerts (8 h)

Instawards Statement of Work (SOW)
30-Day Scoped Engagement

●  Escrow reconciliation check (6 h)

Infrastructure (USD 350)
●  Vercel Pro, 2 seats (USD 20/month each):

USD 40

●  Supabase Pro (USD 25/month): USD 25
●  Managed Stellar mainnet RPC: USD 100
●  Domain: USD 20
●  XLM for mainnet operations (escrow

deployment fees, network fees, settlement
account reserves): USD 165

Summary
●  Deliverable 1: USD 2,250
●  Deliverable 2: USD 1,500
●  Deliverable 3: USD 900
Infrastructure: USD 350

●
Total: USD 5,000 (rate: USD 30/hour)

5. 30-Day Execution Plan & Timeline

5.1 Weekly Breakdown

Week

Planned Work

Expected Output

Week
1

●  Set up mainnet keys and multisig

settlement accounts.

●  Migrate the Trustless Work escrow

integration to mainnet.

●  Move lease records to the production

database.

Week
2

●  On-chain rent payment verification.
Integrate Privy wallets and fee
sponsorship.

●

●  Production deployment and full lease

cycle test.

Week
3

●  Marketplace: listing data model,

publishing flow, public page with filters
and listing page.

●  Request-to-rent flow and management

dashboard.

●  First escrow deployed on mainnet.
●  First settlement account on mainnet.
●  Lease records running on the production

database.

●  Production app running on mainnet.
●  Full test lease cycle completed on mainnet by
the team (escrow deposit, rent payment,
deposit return).

●  Marketplace live.
●  Test lease started from a test listing, with its

deposit in escrow on mainnet.

Instawards Statement of Work (SOW)
30-Day Scoped Engagement

Week
4

●  Admin console.
●  QA, bug fixes and final validation across

all three deliverables.
●  Evidence packaging.

●  Admin console showing the test leases from

mainnet.

●  All three deliverables tested and validated.
●  Evidence page with every link and

transaction.

6. Evidence of Completion (Required)

Important guidance: Evidence should be clear, verifiable, and easy to review by the
Ambassador Chapter Lead with minimal technical expertise.

6.1 Planned Evidence to Be Submitted

Deliverable

Evidence Type
(link, repo, demo, screenshot, doc, tx hash, etc.)

Description

Deliverable 1  Stellar Expert (escrow and transactions) + GitHub repository

+ demo video

Deliverable 2  Live marketplace URL + Stellar Expert + demo video

Deliverable 3  Demo video + screenshots + GitHub repository

One full test lease run
by the team in
production on
mainnet. Its Trustless
Work escrow on
Stellar Expert and its
mainnet transactions:
escrow deposit, rent
payment and deposit
return. A settlement
account on Stellar
Expert showing its
signers. A demo video
of the test lease in
production.

A test listing published
by the team in
production. A test
lease started from that
listing on mainnet,
with its escrow deposit
transaction on Stellar
Expert. Demo video
from search to escrow
deposit, in production.

Video of the admin
console in production,
showing the team's
test leases on mainnet
with their escrow
balances read from
the chain, settlement

Instawards Statement of Work (SOW)
30-Day Scoped Engagement

signers, worker runs
and the reconciliation
check. Screenshots
and the code in the
repository.

6.2 Evidence Verification Checklist (For Ambassador Use)

For each deliverable, the Ambassador Chapter Lead will assess whether evidence is present
and sufficient.

Deliverable

Evidence
Present

Evidence
Partial

Evidence
Missing

Comments

Deliverable 1

Deliverable 2

Deliverable 3

☐

☐

☐

7. Next-Step Alignment

☐

☐

☐

☐

☐

☐

7.1 Anticipated Next Step After Completion

After this Instaward, the most likely next step is:

☒ Apply to SCF Build Award

☐ Continue development independently

☒ Apply for a follow-on Instaward (if eligible)

☐ Seek other ecosystem support

☐ Other:

8. Instawards Constraints Acknowledgement

By submitting this SOW, the Builder acknowledges:

☒ This scope will be completed within 30 days or less.

☒ Instawards support execution, not open-ended exploration.

Instawards Statement of Work (SOW)
30-Day Scoped Engagement

☒ A project may receive no more than two follow-on Instawards.

☒ Each Instaward is capped at $5,000.

☒ Total Instawards funding may not exceed $15,000.

9. Submission Confirmation
Once finalized, this Statement of Work will be submitted by the Ambassador Chapter Lead via
the Instawards Airtable submission form for review and approval.

