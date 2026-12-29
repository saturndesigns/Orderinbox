import type { Lang } from "@/lib/i18n";

// The words of the four plain pages the footer leads to: About, Contact, Privacy and Terms, in both languages.
// A paragraph that starts with "- " is shown as a bullet.

export type InfoSlug = "about" | "contact" | "privacy" | "terms";
export type InfoText = {
  label: string;
  title: string;
  intro: string;
  updated?: string;
  sections: { h?: string; p: string[] }[];
  /** A "Book a demo" button and a "Log in" link after the text. */
  actions?: boolean;
};

export const INFO_UI: Record<Lang, { demo: string; login: string; back: string; email: string }> = {
  en: { demo: "Book a demo", login: "Log in", back: "Back to the home page", email: "Email" },
  el: { demo: "Ζητήστε demo", login: "Σύνδεση", back: "Πίσω στην αρχική σελίδα", email: "Email" },
};

export const INFO: Record<InfoSlug, Record<Lang, InfoText>> = {
  about: {
    en: {
      label: "// About",
      title: "Order entry shouldn’t take the morning.",
      intro:
        "Order Inbox is for food wholesalers whose orders arrive as messages, emails, voice notes, photos and spreadsheets, and end up being typed into the ERP by hand.",
      sections: [
        {
          h: "What it does",
          p: [
            "Order Inbox reads each order as it arrives, finds the product and unit the customer means, marks anything it is unsure of, and prepares a draft sales order for SoftOne.",
            "A person on your team checks and approves every order before it goes anywhere. Your customers keep ordering exactly as they do today.",
          ],
        },
        {
          h: "Why we are building it",
          p: [
            "Typing orders is slow, and it falls on the people who know your customers best. Mistakes are found at the customer’s door. And what each customer means by “the usual” tends to live in one person’s head.",
            "We think that work can be prepared for your team, so they spend the morning on customers and not on data entry.",
          ],
        },
        {
          h: "Where we are",
          p: [
            "We are at an early stage and are starting free trials with a small number of food wholesalers in Greece. If that could be you, we would like to talk.",
          ],
        },
      ],
      actions: true,
    },
    el: {
      label: "// Το project μας",
      title: "Η καταχώριση παραγγελιών δεν χρειάζεται να σας τρώει το πρωί.",
      intro:
        "Το Order Inbox απευθύνεται σε προμηθευτές τροφίμων που λαμβάνουν παραγγελίες με μηνύματα, email, ηχητικά, φωτογραφίες και αρχεία Excel, και τις καταχωρούν με το χέρι στο ERP.",
      sections: [
        {
          h: "Τι κάνει",
          p: [
            "Το Order Inbox διαβάζει κάθε παραγγελία μόλις φτάσει, εντοπίζει το είδος και τη μονάδα μέτρησης που εννοεί ο πελάτης, επισημαίνει ό,τι δεν είναι σαφές και ετοιμάζει προσχέδιο παραγγελίας για το SoftOne.",
            "Κάθε παραγγελία ελέγχεται και εγκρίνεται από άνθρωπο της ομάδας σας πριν προχωρήσει. Οι πελάτες σας συνεχίζουν να παραγγέλνουν όπως ακριβώς σήμερα.",
          ],
        },
        {
          h: "Γιατί το φτιάχνουμε",
          p: [
            "Η καταχώριση παραγγελιών είναι αργή και πέφτει στους ανθρώπους που γνωρίζουν καλύτερα τους πελάτες σας. Τα λάθη φαίνονται στην παράδοση. Και το τι εννοεί κάθε πελάτης όταν ζητά «τα γνωστά» το ξέρει συνήθως ένας μόνο άνθρωπος.",
            "Πιστεύουμε ότι αυτή η δουλειά μπορεί να φτάνει έτοιμη στην ομάδα σας, ώστε το πρωί να αφιερώνεται στους πελάτες και όχι στην πληκτρολόγηση.",
          ],
        },
        {
          h: "Πού βρισκόμαστε",
          p: [
            "Βρισκόμαστε σε αρχικό στάδιο και ξεκινάμε δωρεάν δοκιμές με λίγους προμηθευτές τροφίμων στην Ελλάδα. Αν σας ενδιαφέρει, θα χαρούμε να μιλήσουμε.",
          ],
        },
      ],
      actions: true,
    },
  },
  contact: {
    en: {
      label: "// Contact",
      title: "Talk to us.",
      intro:
        "The quickest way to reach us is to book a thirty-minute demo. Pick a time that suits you and we will call you. You can also email us.",
      sections: [
        {
          h: "Seeing it with your own products",
          p: [
            "If you send us your product catalogue or price list before the demo, we set it up with your own products, so you see orders the way your team would.",
          ],
        },
        {
          h: "Already have an account?",
          p: ["Log in to reach your orders. If you cannot get in, email us at the address below."],
        },
        {
          h: "Questions about your data",
          p: [
            "To ask what information we hold, or to have it corrected or deleted, email us at the address below. The privacy page explains what we handle and why.",
          ],
        },
      ],
      actions: true,
    },
    el: {
      label: "// Επικοινωνία",
      title: "Μιλήστε μαζί μας.",
      intro:
        "Ο πιο γρήγορος τρόπος επικοινωνίας είναι να κλείσετε ένα demo τριάντα λεπτών. Επιλέξτε την ώρα που σας εξυπηρετεί και θα σας καλέσουμε. Μπορείτε επίσης να μας στείλετε email.",
      sections: [
        {
          h: "Με τα δικά σας είδη",
          p: [
            "Αν μας στείλετε τον κατάλογο ή τον τιμοκατάλογό σας πριν από το demo, το ετοιμάζουμε με τα δικά σας είδη, ώστε να δείτε τις παραγγελίες όπως θα τις έβλεπε η ομάδα σας.",
          ],
        },
        {
          h: "Έχετε ήδη λογαριασμό;",
          p: [
            "Συνδεθείτε για να δείτε τις παραγγελίες σας. Αν δεν μπορείτε να συνδεθείτε, στείλτε μας email στη διεύθυνση που ακολουθεί.",
          ],
        },
        {
          h: "Ερωτήσεις για τα δεδομένα σας",
          p: [
            "Για να μάθετε ποια στοιχεία διατηρούμε, ή για διόρθωση ή διαγραφή τους, στείλτε μας email στη διεύθυνση που ακολουθεί. Η πολιτική απορρήτου εξηγεί τι διαχειριζόμαστε και γιατί.",
          ],
        },
      ],
      actions: true,
    },
  },
  privacy: {
    en: {
      label: "// Privacy",
      title: "Privacy",
      updated: "Last updated 29 December 2026",
      intro:
        "This page explains, in short, what information Order Inbox handles and what you can do about it.",
      sections: [
        {
          h: "What we collect",
          p: [
            "Account details, such as your name, email address and company. The orders a wholesaler sends through the service and the information in them, including the names and contact details of their customers. Basic technical information needed to keep you signed in.",
            "We do not use advertising or analytics cookies.",
          ],
        },
        {
          h: "How we use it",
          p: [
            "Only to provide and run the service, to keep it secure, to answer you, and to meet our legal obligations. Orders are prepared automatically, and a person on the wholesaler’s team approves each one before it is sent anywhere.",
            "We do not sell information or use it for advertising.",
          ],
        },
        {
          h: "Who we share it with",
          p: [
            "Service providers that help us run Order Inbox, such as hosting, email and data processing providers. They act only on our instructions. Some may process information outside the European Union. A wholesaler using the service can ask us for the current list.",
          ],
        },
        {
          h: "GDPR",
          p: [
            "We handle personal data in line with the EU General Data Protection Regulation (GDPR) and the UK GDPR. For the orders a wholesaler sends through the service, the wholesaler is the controller and Order Inbox is the processor, under a data processing agreement signed before a trial starts.",
          ],
        },
        {
          h: "How long we keep it",
          p: [
            "While the account is in use. When a wholesaler stops using the service, we delete their order information on request.",
          ],
        },
        {
          h: "Your rights",
          p: [
            "You can ask to see the information we hold about you, to have it corrected or deleted, to limit or object to its use, or to receive a copy. You can also complain to your data protection authority: in Greece, the Hellenic Data Protection Authority (dpa.gr); in the United Kingdom, the Information Commissioner’s Office (ico.org.uk).",
          ],
        },
        {
          h: "Contact and changes",
          p: [
            "For anything about your data, email us at the address below. When this page changes, we update the date at the top.",
          ],
        },
      ],
    },
    el: {
      label: "// Πολιτική απορρήτου",
      title: "Πολιτική απορρήτου",
      updated: "Τελευταία ενημέρωση: 29 Δεκεμβρίου 2026",
      intro:
        "Η σελίδα αυτή εξηγεί, με λίγα λόγια, ποια στοιχεία διαχειρίζεται το Order Inbox και τι μπορείτε να κάνετε εσείς.",
      sections: [
        {
          h: "Τι συλλέγουμε",
          p: [
            "Στοιχεία λογαριασμού, όπως όνομα, email και επιχείρηση. Τις παραγγελίες που στέλνει ένας προμηθευτής μέσω της υπηρεσίας και τα στοιχεία που περιέχουν, μεταξύ των οποίων ονόματα και στοιχεία επικοινωνίας των πελατών του. Βασικά τεχνικά στοιχεία που χρειάζονται για να παραμένετε συνδεδεμένοι.",
            "Δεν χρησιμοποιούμε cookies διαφήμισης ή στατιστικών.",
          ],
        },
        {
          h: "Πώς τα χρησιμοποιούμε",
          p: [
            "Μόνο για την παροχή και τη λειτουργία της υπηρεσίας, για την ασφάλειά της, για να σας απαντάμε και για την τήρηση των νομικών μας υποχρεώσεων. Οι παραγγελίες ετοιμάζονται αυτόματα και κάθε μία εγκρίνεται από άνθρωπο της ομάδας του προμηθευτή πριν αποσταλεί οπουδήποτε.",
            "Δεν πουλάμε στοιχεία και δεν τα χρησιμοποιούμε για διαφήμιση.",
          ],
        },
        {
          h: "Με ποιους τα μοιραζόμαστε",
          p: [
            "Με παρόχους υπηρεσιών που μας βοηθούν στη λειτουργία του Order Inbox, όπως παρόχους φιλοξενίας, email και επεξεργασίας δεδομένων. Ενεργούν μόνο σύμφωνα με τις οδηγίες μας. Ορισμένοι ενδέχεται να επεξεργάζονται στοιχεία εκτός Ευρωπαϊκής Ένωσης. Κάθε προμηθευτής που χρησιμοποιεί την υπηρεσία μπορεί να μας ζητήσει την τρέχουσα λίστα.",
          ],
        },
        {
          h: "GDPR",
          p: [
            "Διαχειριζόμαστε τα προσωπικά δεδομένα σύμφωνα με τον Γενικό Κανονισμό Προστασίας Δεδομένων της ΕΕ (GDPR) και τον UK GDPR. Για τις παραγγελίες που στέλνει ένας προμηθευτής μέσω της υπηρεσίας, υπεύθυνος επεξεργασίας είναι ο προμηθευτής και το Order Inbox είναι ο εκτελών την επεξεργασία, βάσει σύμβασης επεξεργασίας δεδομένων που υπογράφεται πριν ξεκινήσει η δοκιμή.",
          ],
        },
        {
          h: "Για πόσο καιρό τα διατηρούμε",
          p: [
            "Όσο ο λογαριασμός χρησιμοποιείται. Όταν ένας προμηθευτής σταματήσει να χρησιμοποιεί την υπηρεσία, διαγράφουμε τα στοιχεία των παραγγελιών του εφόσον το ζητήσει.",
          ],
        },
        {
          h: "Τα δικαιώματά σας",
          p: [
            "Μπορείτε να ζητήσετε να δείτε τα στοιχεία που διατηρούμε για εσάς, να διορθωθούν ή να διαγραφούν, να περιοριστεί η χρήση τους ή να εναντιωθείτε σε αυτήν, ή να λάβετε αντίγραφο. Μπορείτε επίσης να υποβάλετε καταγγελία στην αρμόδια αρχή προστασίας δεδομένων: στην Ελλάδα, στην Αρχή Προστασίας Δεδομένων Προσωπικού Χαρακτήρα (dpa.gr)· στο Ηνωμένο Βασίλειο, στο Information Commissioner’s Office (ico.org.uk).",
          ],
        },
        {
          h: "Επικοινωνία και αλλαγές",
          p: [
            "Για οτιδήποτε αφορά τα δεδομένα σας, στείλτε μας email στη διεύθυνση που ακολουθεί. Όταν αλλάζει αυτή η σελίδα, ενημερώνουμε την ημερομηνία στην αρχή της.",
          ],
        },
      ],
    },
  },
  terms: {
    en: {
      label: "// Terms",
      title: "Terms of use",
      updated: "Last updated 29 December 2026",
      intro:
        "These terms cover the use of this website and of Order Inbox during its early-access period. Each trial is also covered by a written agreement with the wholesaler; where the two differ, that agreement applies.",
      sections: [
        {
          h: "The service",
          p: [
            "Order Inbox reads the orders a wholesaler receives and prepares them as draft sales orders for the wholesaler’s ERP. It is in early access: features change, and the service may be interrupted.",
          ],
        },
        {
          h: "Accounts",
          p: [
            "Accounts are by invitation. Keep your sign-in details safe, and tell us if you think someone else has used your account. You are responsible for what is done under it.",
          ],
        },
        {
          h: "Your responsibilities",
          p: [
            "You confirm that you have the right to send us the orders and customer information you put through the service.",
            "Order Inbox prepares drafts, and it can misread an order. A person on your team checks and approves each order before it is sent to your ERP. You remain responsible for the orders you approve, and for your prices, stock and deliveries.",
          ],
        },
        {
          h: "Your information",
          p: [
            "Your orders, customers and product list remain yours. We use them only to provide the service to you. The privacy page explains how.",
          ],
        },
        {
          h: "Fair use",
          p: [
            "Do not use the service for anything unlawful, do not try to break or overload it, and do not resell it without our written agreement.",
          ],
        },
        {
          h: "Trials and price",
          p: [
            "Trials are free and no payment details are taken. Any paid plan is agreed in writing before it starts.",
          ],
        },
        {
          h: "What we can and cannot promise",
          p: [
            "During early access the service is provided as it is. We do not promise that it will be uninterrupted or free of errors. As far as the law allows, we are not liable for indirect losses, or for losses that come from orders approved by your team. Nothing here limits liability that cannot be limited by law.",
          ],
        },
        {
          h: "Ending",
          p: [
            "You can stop using the service at any time, and so can we. Ask us and we will delete your order information.",
          ],
        },
        {
          h: "Changes",
          p: [
            "When these terms change, we update the date at the top. To ask about them, use the contact page.",
          ],
        },
      ],
    },
    el: {
      label: "// Όροι χρήσης",
      title: "Όροι χρήσης",
      updated: "Τελευταία ενημέρωση: 29 Δεκεμβρίου 2026",
      intro:
        "Οι όροι αυτοί αφορούν τη χρήση του site και του Order Inbox κατά την περίοδο πρώιμης πρόσβασης. Κάθε δοκιμή καλύπτεται επίσης από έγγραφη συμφωνία με τον προμηθευτή· όπου υπάρχει διαφορά, ισχύει η συμφωνία αυτή.",
      sections: [
        {
          h: "Η υπηρεσία",
          p: [
            "Το Order Inbox διαβάζει τις παραγγελίες που λαμβάνει ένας προμηθευτής και τις ετοιμάζει ως προσχέδια παραγγελιών πώλησης για το ERP του. Βρίσκεται σε πρώιμη πρόσβαση: οι λειτουργίες αλλάζουν και η υπηρεσία ενδέχεται να διακοπεί προσωρινά.",
          ],
        },
        {
          h: "Λογαριασμοί",
          p: [
            "Οι λογαριασμοί δημιουργούνται μόνο με πρόσκληση. Φυλάξτε τα στοιχεία σύνδεσής σας και ενημερώστε μας αν θεωρείτε ότι κάποιος άλλος χρησιμοποίησε τον λογαριασμό σας. Είστε υπεύθυνοι για όσα γίνονται μέσω αυτού.",
          ],
        },
        {
          h: "Οι υποχρεώσεις σας",
          p: [
            "Βεβαιώνετε ότι έχετε το δικαίωμα να μας στέλνετε τις παραγγελίες και τα στοιχεία πελατών που περνούν από την υπηρεσία.",
            "Το Order Inbox ετοιμάζει προσχέδια και μπορεί να διαβάσει λάθος μια παραγγελία. Κάθε παραγγελία ελέγχεται και εγκρίνεται από άνθρωπο της ομάδας σας πριν αποσταλεί στο ERP σας. Για τις παραγγελίες που εγκρίνετε, καθώς και για τις τιμές, τα αποθέματα και τις παραδόσεις σας, υπεύθυνοι παραμένετε εσείς.",
          ],
        },
        {
          h: "Τα στοιχεία σας",
          p: [
            "Οι παραγγελίες, οι πελάτες και ο κατάλογος ειδών σας παραμένουν δικά σας. Τα χρησιμοποιούμε μόνο για να σας παρέχουμε την υπηρεσία. Η πολιτική απορρήτου εξηγεί τον τρόπο.",
          ],
        },
        {
          h: "Ορθή χρήση",
          p: [
            "Μη χρησιμοποιείτε την υπηρεσία για παράνομους σκοπούς, μην επιχειρείτε να την παραβιάσετε ή να την υπερφορτώσετε, και μην τη μεταπωλείτε χωρίς έγγραφη συμφωνία μας.",
          ],
        },
        {
          h: "Δοκιμές και τιμή",
          p: [
            "Οι δοκιμές είναι δωρεάν και δεν ζητούνται στοιχεία πληρωμής. Οποιοδήποτε πρόγραμμα με χρέωση συμφωνείται εγγράφως πριν ξεκινήσει.",
          ],
        },
        {
          h: "Τι μπορούμε και τι δεν μπορούμε να υποσχεθούμε",
          p: [
            "Κατά την πρώιμη πρόσβαση η υπηρεσία παρέχεται ως έχει. Δεν υποσχόμαστε ότι θα λειτουργεί αδιάλειπτα ή χωρίς σφάλματα. Στον βαθμό που το επιτρέπει ο νόμος, δεν ευθυνόμαστε για έμμεσες ζημίες ή για ζημίες που προκύπτουν από παραγγελίες που ενέκρινε η ομάδα σας. Τίποτα από τα παραπάνω δεν περιορίζει ευθύνη που δεν μπορεί να περιοριστεί κατά τον νόμο.",
          ],
        },
        {
          h: "Λήξη",
          p: [
            "Μπορείτε να σταματήσετε να χρησιμοποιείτε την υπηρεσία οποιαδήποτε στιγμή, όπως και εμείς. Αν το ζητήσετε, διαγράφουμε τα στοιχεία των παραγγελιών σας.",
          ],
        },
        {
          h: "Αλλαγές",
          p: [
            "Όταν αλλάζουν οι όροι, ενημερώνουμε την ημερομηνία στην αρχή της σελίδας. Για απορίες, χρησιμοποιήστε τη σελίδα επικοινωνίας.",
          ],
        },
      ],
    },
  },
};
