// Version 2 of the club's Terms and Conditions of Sale (30 Nov 2026): version 1
// (terms-of-sale-2026-11.ts) with its factual errors about how the Store works
// corrected (collection only, no accounts, BOB Wallet and card payments
// confirmed automatically, e-mail only, card refunds to the card, clause 9.5,
// no separate Privacy and Cookie Policy). Everything else is the club's text.
// Publish further changes as a new version (see lib/legal/terms.ts).

import type { TermsSection } from "./terms";

export const TERMS_TITLE = "Terms and Conditions of Sale";

export const TERMS_SECTIONS: TermsSection[] = [
  {
    "number": "1",
    "title": "SCOPE AND ACCEPTANCE",
    "blocks": [
      {
        "kind": "clause",
        "number": "1.1",
        "text": "These Terms and Conditions of Sale (the \"Terms\") govern every purchase of products made through the online Store available at athletico-lb.com (the “Store”) by a customer (the \"Customer\", \"you\")."
      },
      {
        "kind": "clause",
        "number": "1.2",
        "text": "Before placing an order, you must confirm that you have read and accepted these Terms by ticking the box provided at checkout. The version of the Terms in force on the date of your order applies to that order. We keep an electronic record of your acceptance and of the version accepted, and you can download and save these Terms at any time."
      },
      {
        "kind": "clause",
        "number": "1.3",
        "text": "These Terms do not apply to memberships or academy registrations, which are governed by separate terms."
      },
      {
        "kind": "clause",
        "number": "1.4",
        "text": "We may amend these Terms from time to time. Amendments apply only to orders placed after the amended Terms are published on the Store."
      }
    ]
  },
  {
    "number": "2",
    "title": "ELIGIBILITY",
    "blocks": [
      {
        "kind": "clause",
        "number": "2.1",
        "text": "You must be at least eighteen (18) years old to place an order. Minors may purchase only with the consent of a parent."
      },
      {
        "kind": "clause",
        "number": "2.2",
        "text": "Orders are placed as a guest. No account is needed to order."
      },
      {
        "kind": "clause",
        "number": "2.3",
        "text": "You undertake that all information you provide (name, telephone number, e-mail, collection branch) is accurate and complete. We are not liable for failed or delayed collection caused by incorrect information."
      }
    ]
  },
  {
    "number": "3",
    "title": "PRODUCTS",
    "blocks": [
      {
        "kind": "clause",
        "number": "3.1",
        "text": "All products sold on the Store are official Athletico Club SC merchandise or products selected by third-party suppliers."
      },
      {
        "kind": "clause",
        "number": "3.2",
        "text": "We make every reasonable effort to display products accurately. Colors may vary slightly depending on your screen, and product images are for illustration."
      },
      {
        "kind": "clause",
        "number": "3.3",
        "text": "All products are offered subject to availability. We may limit the quantity of any product that can be purchased per Customer or per order, particularly for new kit launches and limited editions, and may cancel orders that appear to be placed for resale."
      }
    ]
  },
  {
    "number": "4",
    "title": "PRICES",
    "blocks": [
      {
        "kind": "clause",
        "number": "4.1",
        "text": "Prices are displayed in US dollars and include VAT."
      },
      {
        "kind": "clause",
        "number": "4.2",
        "text": "We may change prices at any time, but price changes do not affect orders that have already been confirmed."
      },
      {
        "kind": "clause",
        "number": "4.3",
        "text": "If a product is displayed at a price that is obviously incorrect (for example, due to a technical or typing error), we are not obliged to supply the product at that price. We will inform you and give you the choice to confirm the order at the correct price or cancel it with a full refund of any amount paid."
      }
    ]
  },
  {
    "number": "5",
    "title": "ORDERS AND FORMATION OF THE CONTRACT",
    "blocks": [
      {
        "kind": "clause",
        "number": "5.1",
        "text": "To order, select your products, review your basket, accept these Terms and click “Place Order”, then pay by BOB Wallet (BOB Finance) or by card (Mastercard, Visa) as set out in Clause 6."
      },
      {
        "kind": "clause",
        "number": "5.2",
        "text": "After you place an order, you will receive an automatic acknowledgement of receipt. This acknowledgement does not mean your order has been accepted."
      },
      {
        "kind": "clause",
        "number": "5.3",
        "text": "The contract of sale is formed when, after your full payment has been confirmed, we send you an order confirmation by e-mail (the \"Order Confirmation\"). Payments by BOB Wallet and by card are confirmed to us directly by BOB Finance and by the Bank. Orders are processed only after full payment has been confirmed and the Order Confirmation sent."
      },
      {
        "kind": "clause",
        "number": "5.4",
        "text": "Once the order is ready for collection , our representative will contact you. You have to make sure to present the number of the order/Order Confirmation in order for the representative to hand you the ordered items. Athletico Club SC shall not be liable for any delay in notifying the Customer that an order is ready for collection, or in receiving products from its suppliers, where such delay results from force majeure or any other cause beyond its reasonable control."
      },
      {
        "kind": "clause",
        "number": "5.5",
        "text": "The Store may, at its discretion, decline any order, including in cases of unavailability, pricing error (Clause 4.3), payment not completed (Clause 6.4), or suspected fraud or resale. Any amount paid shall be refunded through the original payment method (BOB Finance or Bank), subject to the refund policies, timelines and fees of the relevant bank, card issuer or payment institution (BOB Finance). Once the refund has been initiated, Athletico Club SC shall not be responsible or liable for any delay, deduction or charge attributable to such bank, card issuer or payment institution (BOB Finance)."
      }
    ]
  },
  {
    "number": "6",
    "title": "PAYMENT",
    "blocks": [
      {
        "kind": "clause",
        "number": "6.1",
        "text": "Payment is accepted exclusively by BOB Wallet through BOB Finance or by card (Mastercard, Visa). We do not accept cash or any other method of payment."
      },
      {
        "kind": "clause",
        "number": "6.2",
        "text": "If you pay by BOB Wallet, we send a payment request for the exact order total to the BOB Finance mobile number you enter at checkout, and you approve it in the BOB Finance application. If you pay by card, you pay on the Bank's secure payment page; we never see or store your card details."
      },
      {
        "kind": "clause",
        "number": "6.3",
        "text": "The amount to pay is the order total shown at checkout. It is set by us and cannot be changed during payment."
      },
      {
        "kind": "clause",
        "number": "6.4",
        "text": "If a payment is refused, cancelled or not approved in time, your order is not processed and you may try again from your order page. If an order is cancelled after an amount has been received, that amount will be refunded to you."
      },
      {
        "kind": "clause",
        "number": "6.5",
        "text": "Your order is processed, and products are prepared for collection, only after full payment has been confirmed. Collection times run from the date of the Order Confirmation."
      },
      {
        "kind": "clause",
        "number": "6.6",
        "text": "Any fees or commissions charged to you by BOB Finance or by your bank for making the payment are borne by you."
      },
      {
        "kind": "clause",
        "number": "6.7",
        "text": "BOB Finance and the Bank act as independent payment service providers. We are not responsible for delays or errors attributable to BOB Finance or the Bank, or to incorrect payment details entered by you (such as a wrong BOB Finance mobile number), but we will cooperate with you to trace any payment."
      },
      {
        "kind": "clause",
        "number": "6.8",
        "text": "Pay only through the Store's checkout. We will never ask you to pay by another method, or to a different beneficiary, by phone or by message."
      },
      {
        "kind": "clause",
        "number": "6.9",
        "text": "An invoice is issued for every order and sent electronically."
      }
    ]
  },
  {
    "number": "7",
    "title": "CONTACT",
    "blocks": [
      {
        "kind": "paragraph",
        "text": "For any questions: email: philmatta@athleticosportsclub.com/ phone number: +96176927288 , within the working hours."
      }
    ]
  },
  {
    "number": "8",
    "title": "TRANSFER OF RISK AND OWNERSHIP",
    "blocks": [
      {
        "kind": "clause",
        "number": "8.1",
        "text": "Risk of loss or damage to the products passes to you when the products are collected by you or by the person you designate to collect them."
      },
      {
        "kind": "clause",
        "number": "8.2",
        "text": "Ownership of the products passes to you upon receiving the ordered item."
      }
    ]
  },
  {
    "number": "9",
    "title": "RIGHT OF RETURNS, EXCHANGES AND REFUNDS",
    "blocks": [
      {
        "kind": "paragraph",
        "text": "This Clause does not limit your statutory rights under the Consumer Protection Laws. (the \"Consumer Protection Laws\")."
      },
      {
        "kind": "subheading",
        "number": "9.1",
        "text": "Condition of Returned Products"
      },
      {
        "kind": "paragraph",
        "text": "Returned products must be unworn, unwashed, in their original condition and packaging, with all tags and labels attached."
      },
      {
        "kind": "subheading",
        "number": "9.2",
        "text": "How to Return"
      },
      {
        "kind": "clause",
        "number": "9.2.1",
        "text": "After you notify us, we will send you a return authorization number by e-mail."
      },
      {
        "kind": "clause",
        "number": "9.2.2",
        "text": "You may return products at the same location where the order was collected. The Customer shall present the product in its original condition and packaging, with all tags attached, together with proof of purchase, within 2 days from the date of collection"
      },
      {
        "kind": "clause",
        "number": "9.2.3",
        "text": "You remain responsible for the products until they are returned to us."
      },
      {
        "kind": "subheading",
        "number": "9.3",
        "text": "Refunds"
      },
      {
        "kind": "clause",
        "number": "9.3.1",
        "text": "After receiving and inspecting the returned products, we will refund the price of the returned products within seven (7) days."
      },
      {
        "kind": "clause",
        "number": "9.3.2",
        "text": "Refunds of BOB Wallet payments are made by BOB Finance transfer to the person who made the original payment, in the name stated on the original payment. We will send you the transaction number so that you can collect the refund at any BOB Finance outlet or through the BOB Finance application. Refunds of card payments are made to the card used for the original payment, through the Bank's payment gateway."
      },
      {
        "kind": "clause",
        "number": "9.3.3",
        "text": "The fee for sending a BOB Finance refund transfer is borne by us. Any fee you paid for your original payment is refunded where the refund results from our fault (defective, wrong or late product, or cancellation by us)."
      },
      {
        "kind": "clause",
        "number": "9.3.4",
        "text": "To receive a refund by BOB Finance transfer, you must provide your full name as it appears on your identity document and your phone number, which must match the details of the original payment. We are not responsible for delays caused by incorrect details provided by you."
      },
      {
        "kind": "subheading",
        "number": "9.4",
        "text": "Exchanges"
      },
      {
        "kind": "clause",
        "number": "9.4.1",
        "text": "You may exchange a product for a different size or color of the same product within 2 days of item collection, subject to availability and to the conditions in Clause 9.1."
      },
      {
        "kind": "clause",
        "number": "9.4.2",
        "text": "If you exchange for a product with a higher price, the difference must be paid before the exchanged product is handed over. If the new product has a lower price, the difference is refunded under Clause 9.3."
      },
      {
        "kind": "clause",
        "number": "9.4.3",
        "text": "If the requested size or color is not available, the return will be treated as a refund under Clause 9.3."
      },
      {
        "kind": "subheading",
        "number": "9.5",
        "text": "Defective, Damaged or Wrong Products"
      },
      {
        "kind": "clause",
        "number": "9.5.1",
        "text": "If you receive a product that is defective, damaged, or different from what you ordered, you should inform the admin upon collection of the order or as soon as you discover a hidden defect."
      },
      {
        "kind": "clause",
        "number": "9.5.2",
        "text": "In these cases, we will at your choice repair or replace the product free of charge, or refund you in full."
      }
    ]
  },
  {
    "number": "10",
    "title": "PRODUCT GUARANTEE",
    "blocks": [
      {
        "kind": "clause",
        "number": "10.1",
        "text": "We guarantee that the products conform to their description and are free from defects at collection. If a product is defective or does not conform, we will, at your choice and where possible, repair or replace it free of charge within a reasonable time, or refund it."
      },
      {
        "kind": "clause",
        "number": "10.2",
        "text": "The guarantee does not cover normal wear and tear, damage caused by misuse, accident, or failure to follow the care and washing instructions on the product label, or alterations made by anyone other than us."
      }
    ]
  },
  {
    "number": "11",
    "title": "LIABILITY",
    "blocks": [
      {
        "kind": "clause",
        "number": "11.1",
        "text": "Nothing in these Terms excludes or limits any right you have as a consumer under Lebanese law that cannot be excluded or limited by contract."
      },
      {
        "kind": "clause",
        "number": "11.2",
        "text": "Subject to Clause 11.1, we are not liable for any indirect or consequential loss, or for losses not caused by our breach, and our total liability in connection with any order is limited to the total amount paid for that order."
      }
    ]
  },
  {
    "number": "12",
    "title": "FORCE MAJEURE",
    "blocks": [
      {
        "kind": "clause",
        "number": "12.1",
        "text": "We are not liable for any delay or failure to perform caused by events beyond our reasonable control, including: war, hostilities or security incidents; road closures, strikes, demonstrations or civil unrest; natural disasters; epidemics; power, fuel or telecommunications outages; customs or port disruptions; and decisions of public authorities."
      },
      {
        "kind": "clause",
        "number": "12.2",
        "text": "We will notify you promptly of any such event and its expected duration. If the event delays your order by more than thirty (30) days, either party may cancel the affected order and any amount paid will be refunded in full."
      }
    ]
  },
  {
    "number": "13",
    "title": "INTELLECTUAL PROPERTY",
    "blocks": [
      {
        "kind": "clause",
        "number": "13.1",
        "text": "The Club's name, crest, logos, trademarks, kit designs, photographs and all content on the Store belong to the Club or its licensors. Purchasing a product does not grant you any right to use them for commercial purposes."
      },
      {
        "kind": "clause",
        "number": "13.2",
        "text": "You may not resell products purchased from the Store in a manner that suggests an affiliation with or endorsement by the Club."
      }
    ]
  },
  {
    "number": "14",
    "title": "PERSONAL DATA",
    "blocks": [
      {
        "kind": "paragraph",
        "text": "We process your personal data in accordance with Law 81/2018. We use the details you give at checkout only to process, prepare and hand over your order and to contact you about it, and we share them only as needed to take your payment (BOB Finance and Banks)."
      }
    ]
  },
  {
    "number": "15",
    "title": "ELECTRONIC COMMUNICATIONS",
    "blocks": [
      {
        "kind": "paragraph",
        "text": "You agree that communications relating to your order may be sent electronically by e-mail and that electronic records and communications have the same evidential value as written documents, in accordance with Law 81/2018."
      }
    ]
  },
  {
    "number": "16",
    "title": "CUSTOMER SERVICE AND COMPLAINTS",
    "blocks": [
      {
        "kind": "paragraph",
        "text": "For any question or complaint, contact us at philmatta@athleticosportsclub.com or +96176927288 quoting your order number. We will acknowledge your complaint within two (2) business days and aim to resolve it within ten (10) business days."
      }
    ]
  },
  {
    "number": "17",
    "title": "GOVERNING LAW AND JURISDICTION",
    "blocks": [
      {
        "kind": "clause",
        "number": "17.1",
        "text": "These Terms and every sale made through the Store are governed by Lebanese law."
      },
      {
        "kind": "clause",
        "number": "17.2",
        "text": "Any dispute shall be submitted to the competent courts of Beirut."
      }
    ]
  },
  {
    "number": "18",
    "title": "GENERAL PROVISIONS",
    "blocks": [
      {
        "kind": "clause",
        "number": "18.1",
        "text": "If any provision of these Terms is held invalid or unenforceable, the remaining provisions remain in full force and effect."
      },
      {
        "kind": "clause",
        "number": "18.2",
        "text": "Our failure to enforce any right does not constitute a waiver of that right."
      },
      {
        "kind": "clause",
        "number": "18.3",
        "text": "These Terms, together with the Order Confirmation, constitute the entire agreement between you and us regarding your order."
      }
    ]
  }
];
