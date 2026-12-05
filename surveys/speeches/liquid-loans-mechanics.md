# Liquid Loans — the vault, not a bank

Spoken class. Advance on the slide cue. Do not quote a live TCR, a PLS price, or a yield. Constants on the deck are from the current PLS VaultManager. The site is liquidloans.io.

## Slide 1

Liquid Loans is a CDP on PulseChain. You lock PLS. You mint USDL against it. The rules live in the VaultManager, not in a rate sheet. This class follows the mechanics deck. If a number is not on that deck, do not say it.

## Slide 2

This is not POWERCITY EARN. That one takes PLSX and mints PXDC. This is not FLEX. That one takes HEX and mints HEXDC. This is not Phiat. One address can sit in more than one of those, and they still are not the same vault. Say PLS and USDL before you say borrow.

## Slide 3

One borrower address has one vault. PLS goes in as collateral. USDL comes out as debt. The gas compensation is two hundred USDL, held aside in the recorded debt. Net debt is what you actually borrowed after that reserve. Minimum net debt is one thousand eight hundred USDL. Below that, the contract will not keep the vault open.

## Slide 4

Two ratios decide the room. The minimum collateral ratio is one hundred ten percent. Drop under it and the vault can be liquidated. The critical collateral ratio is one hundred fifty percent. When the whole system sits under that, recovery mode is on, and the liquidation bar is not the same as on a quiet day.

## Slide 5

ICR is your vault. Collateral value over debt, at the price the next transaction would use. TCR is the whole system. One healthy vault does not save a thin one. The lowest ICR sits at the tail of SortedVaults. That is who a redemption or a liquidation looks at first. Do not read a screenshot of last week’s ratio as the live rule.

## Slide 6

Opening, adding, and drawing all go through BorrowerOperations. The borrowing fee sits on a floor of one half of one percent, and it cannot be tuned above five percent. The redemption fee has the same floor. Those are contract floors, not a promised cost for a specific click. The click still shows the fee at that moment.

## Slide 7

If a vault is too thin, it can be closed by someone else. The Stability Pool is first in line: USDL sitting in the pool burns against the debt, and the PLS collateral is shared to depositors. If the pool cannot cover it, leftover debt and collateral redistribute onto remaining vaults. That is not a bonus. That is how the set stays solvent.

## Slide 8

A redemption is not a liquidation. Someone burns USDL and takes PLS out of the lowest ICR vaults, at the oracle price, minus the fee. The borrower keeps the reduced debt. They did not “get liquidated.” They got redeemed against. If you cannot say which of those two happened, you are not ready to explain the bag.

## Slide 9

LOAN is the protocol token. Staking it is a separate act from holding a vault and from sitting in the Stability Pool. Fees can flow to stakers. That is not a reason to treat LOAN as the collateral, and it is not a reason to treat USDL as a second PLS. Three artifacts: vault, pool deposit, LOAN stake. Name which one you hold.

## Slide 10

The price feed is Fetch first, with a fallback and a last-good price if both fail. fetchPrice is not a quiet view. The next borrow, redeem, or liquidate uses whatever that call returns. Do not teach a Dexscreener print as the Liquid Loans price.

## Slide 11

The current VaultManager is the PLS one. An older PLSX TroveManager still exists on the same chain. Reading that address as “your Liquid Loans vault” is how a guide lies. Amplifier on POWERCITY can drive into Liquid Loans. It is not Liquid Loans. The product you click is liquidloans.io.

## Slide 12

Open the mechanics deck and name the artifact: a vault, a Stability Pool deposit, or a LOAN stake. Then open liquidloans.io if the person is going to click. Do not send them to a clone, a claim page, or a sister CDP with a familiar logo. If the HEX or PulseChain rules are still fuzzy, those classes come first. This one only covers the vault.
