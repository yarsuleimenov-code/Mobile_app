# How to Complete a Delivery

**Use this article when:** you deliver cargo and need to confirm its condition and handoff.

1. Open the Delivery stop or search the **Order number** on the Delivery screen. At an assigned stop, select **Start Delivery** when work begins.
2. Compare the displayed place count, weight, volume and **Pickup photos** with the physical cargo.
3. Add at least one **Delivery photo**, or if you find damage, select **Record damage**, add a damage photo and describe it.
4. Select **Continue to Delivery review**. Open **Delivery review**; if Pickup is not locked, complete Pickup review/signing first.
5. Review Delivery evidence and exceptions. Choose **Sign on device** or **SMS code** and check the driver name, filled automatically from the profile. Each party enters an optional **Your comment** on their own signing screen. For SMS code, enter **Contact comment (reported)** before verification; the driver comments before their signature. In the prototype `111111` is always invalid.
6. Complete the contact confirmation, obtain the Zaberman driver signature, select **Complete Order eBOL** and open **View POD**.
7. At an assigned stop, select **Complete stop** after confirming the handoff.

**Expected result:** the local Delivery is confirmed, both document snapshots are locked, and POD is available.

If cargo was handed over but contact confirmation is unavailable, use **Unable to get contact confirmation** in original Pickup/Delivery review, enter a reason and obtain the driver signature, then Complete stop. This does not apply to Supplemental. If no handoff happened, use **Fail stop** with a reason; **Undo** is available before Complete route. The current form blocks continuation without photos: keep the draft and contact the manager; the BD-09 override is not implemented. SMS/calls/signatures and photos are demonstrated locally.

**Important:** “Delivery ready for review” and “Order eBOL completed” are separate steps. An unsigned Supplemental Pickup blocks Delivery confirmation. Documented damage does not itself block the handoff.

**If something goes wrong:** “Order not found” means this browser state has no Pickup record for the number. Recheck the Order; do not select a different one to bypass the message. See [User Guide: Delivery](../../docs/mobile-app/user-guide.md#delivery).
