# Buyer delivery page

The owner requested removing Join Game from the buyer's private delivery page
before sending the completed game's ready email. The page now has Host Game and
Edit Game in two desktop columns, stacked on mobile. Its note directs guests to
the QR code on the host screen. The public participant route and host-screen
joining flow remain available.

Updated the delivery guide and existing browser regression test. All four
delivery-page checks passed in Chromium and Firefox desktop plus Chromium and
WebKit mobile, including private link targets, no Join Game card, and no horizontal
overflow. Desktop and mobile screenshots were reviewed. Astro check passed with
zero errors/warnings and one existing Person.astro hint; the 58-page build passed.

Ready emails remain manual and require the owner's explicit request. Buyer
addresses, private links, message bodies and send receipts stay outside Git.
