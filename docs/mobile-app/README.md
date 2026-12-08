# Mobile App documentation

> Prototype approved by CEO, as confirmed by the owner on 2026-10-16. Current UI/UX and implemented behavior are the reference for technical documentation. [Project baseline](../PROJECT_BASELINE.md). Implementation limits below still apply.

[Русская версия](ru/README.md)

Zaberman Mobile App is a business prototype for completing a required vehicle Pre-trip inspection, recording cargo at Pickup, verifying it at Delivery, and handling Interstate loading, receiving, and documents. The active interface uses Home, Tasks, Scan, Inbox, and More. All current operational data and actions in the wireframe are local simulations; this is not a production system.

Help checked on 2026-12-02; revision **v1.1 docs.1**. Release 1 is agreed for iPhone/iPad; the complete Android release is not confirmed. Interstate and real telephony are deferred; their prototype screens do not include them in Release 1.

## Reading order

1. [Quick Start](quick-start.md) — first use and the shortest paths through Pickup and Delivery.
2. [User Guide](user-guide.md) — screen-by-screen instructions and exceptions.
3. [Business Overview](business-overview.md) — entities, processes, navigation, and confirmed rules.

## Knowledge Base

- [Getting Started](../../knowledge-base/mobile-app/getting-started.md)
- [Pickup](../../knowledge-base/mobile-app/pickup.md)
- [Delivery](../../knowledge-base/mobile-app/dropoff.md)
- [Same Day](../../knowledge-base/mobile-app/same-day.md)
- [Scan and Cargo](../../knowledge-base/mobile-app/scan-and-cargo.md)
- [Interstate and BOL](../../knowledge-base/mobile-app/interstate-and-bol.md)

## Scope and evidence

The RU/EN User Guide uses 15 screenshots: 13 retained from 2026-11-10; Home was updated and the Post-trip start screen added on 2026-12-02. They show sample data, not real operations. The 2026-12-02 control run verified the cycle from the v1.1 archive, Fail/Undo, contact pending and sync retry. Physical devices and a real employee shift were not tested.

These pages describe the active routes in `wireframe/src/App.tsx` and the behavior in the connected screens and domain modules. Product decisions in `docs/system-report/STAGE_0_PRODUCT_DECISIONS.md` are identified as future design where the active UI does not implement them. Legacy components outside the active router are not user workflows. **Implemented** means interactive in the browser; **Simulated** means the UI changes local mock state; **Planned** means a documented target without an active route; **Unknown** means the available evidence does not establish the behavior.

The documentation was synchronized on **2026-11-10** with prototype `3f5b37d`, including John Doe, QR labels, reference photos for all orders, Administration scenarios, stop-card colors and Delivery completion after Pickup review. [User Guide](user-guide.md#tasks-and-order-details).

Chrome checks on 2026-11-10 covered all 29 order galleries, Home/Tasks card colors, Fail/Undo, Delivery #11076543 through Pickup review, completion of a previously saved Delivery, preservation of signed documents and starting the next stop. The route Pickup also reached **Stop completed**. The application build and 205 automated tests passed.

Chrome walkthroughs on 2026-11-06 at 390 px covered Pickup → Supplemental → Delivery → POD, automatic driver names and preservation of historical signers, Pre-trip/Post-trip, QR preview/lookup and duplicate scans, broker photos, all five next-day Delivery places, warehouse return before Post-trip and partial sync with retry. Earlier walkthroughs covered Home → Tasks → Scan → More and Interstate loading/receiving. These were separate local scenarios. A complete shift with warehouse staff, a phone and real hardware has not been validated. Pickup/Delivery OTP remains covered by source and automated checks in this verification record.
