> For the complete documentation index, see [llms.txt](https://lendaraprotocol.gitbook.io/lendara/llms.txt). Markdown versions of documentation pages are available by appending `.md` to page URLs; this page is available as [Markdown](https://lendaraprotocol.gitbook.io/lendara/examples/real-estate-rental.md). Agents can also search and read this documentation through its [MCP server](https://lendaraprotocol.gitbook.io/lendara/~gitbook/mcp).

# Real Estate Rental

Language: **English** | [Español](https://lendaraprotocol.gitbook.io/lendara/es.md)

***

## Example: Real Estate Rental

Complete investment lifecycle for a rental property project.

### Scenario

* **Asset:** Apartment complex (12 units)
* **Funding need:** 100,000 USDC
* **Expected ROI:** 10% annual from rental income
* **Milestones:** 3 disbursement + 4 quarterly returns

### Full Code

```typescript
import { LendaraClient, formatUsdc, parseUsdc } from "@lendara/sdk";
import type { RoleAddresses } from "@lendara/sdk";

const client = new LendaraClient({
  network: "testnet",
  trustlessWorkApiKey: "YOUR_API_KEY",
});

const addresses: RoleAddresses = {
  operator: "GOPERATOR_PROPERTY_MANAGER...",
  verificationAgent: "GVERIFIER_PROPERTY_AUDITOR...",
  poolManager: "GMANAGER_POOL_CONTROLLER...",
  arbitrator: "GARBITRATOR_DISPUTE_RESOLVER...",
  platform: "GPLATFORM_LENDARA_FEE_ADDRESS...",
};

const VAULT_ADDRESS = "GVAULT_CONTRACT_ADDRESS...";

async function main() {
  // 1. Create project from template
  const project = await client.createProject({
    templateId: "real-estate-rental",
    name: "Downtown Apartment Complex",
    description: "12-unit building, projected 10% annual ROI",
    totalAmount: parseUsdc("100000"),
    roiPercentage: 10,
    addresses,
  });

  // 2. Deploy escrow with template milestones
  const escrow = await client.createEscrow(
    project,
    parseUsdc("100000"),    // totalAmount
    parseUsdc("110000"),    // returnAmount (100k + 10% ROI)
    addresses,
    addresses.operator,
    VAULT_ADDRESS,
    { platformFee: 2 }
  );

  console.log(`Escrow: ${escrow.escrowContractId}`);
  // Sign the unsignedXdr with your wallet, then sendTransaction()

  // 3. Funding round
  // Investors call token_sale.buy() with USDC

  // 4. Disbursement — release funds to property manager
  // Milestone 0: Property acquisition (70%)
  await client.updateMilestoneStatus(
    escrow.escrowContractId, 0, "completed",
    "ipfs://QmPropertyDeed...", addresses.operator
  );
  await client.approveMilestone(escrow.escrowContractId, 0, addresses.verificationAgent);
  await client.releaseMilestoneFunds(escrow.escrowContractId, addresses.poolManager, 0);

  // Milestone 1: Renovation (20%)
  // Milestone 2: Operating reserve (10%)
  // ... same pattern

  // 5. Quarterly returns
  // Operator collects rent, deposits in vault, marks return milestones

  // Milestone 3: Q1 rental income (25% of returnAmount)
  await client.updateMilestoneStatus(
    escrow.escrowContractId, 3, "completed",
    "ipfs://QmQ1RentReceipts...", addresses.operator
  );

  // 6. Investor claims
  const preview = await client.previewClaim(VAULT_ADDRESS, "GINVESTOR...");
  console.log(`Would receive: ${formatUsdc(preview.usdcAmount)} USDC`);
  // Investor calls vault.claim() to burn tokens and receive USDC
}

main().catch(console.error);
```

### Template Details

The `real-estate-rental` template provides:

* 7 milestones (3 disbursement + 4 quarterly returns)
* Suggested ROI range 8–12%
* Investment range 100–10,000 USDC
* Up to 100 investors
* 30-day funding deadline
* 2% platform fee

### Key Points

* Property acquisition receives 70% of funds upfront
* Returns come in quarterly, distributing income over the year
* The real estate auditor (Verification Agent) verifies occupancy and rent collection
* Investors can claim partial returns as each quarterly milestone completes
