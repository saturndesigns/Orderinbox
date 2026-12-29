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

export const INFO_UI: Record<Lang, { demo: string; login: string; back: string }> = {
  en: { demo: "Book a demo", login: "Log in", back: "Back to the home page" },
  el: { demo: "Ζητήστε demo", login: "Σύνδεση", back: "Πίσω στην αρχική σελίδα" },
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
        "The quickest way to reach us is to book a thirty-minute demo. Pick a time that suits you and we will call you.",
      sections: [
        {
          h: "Seeing it with your own products",
          p: [
            "If you send us your product catalogue or price list before the demo, we set it up with your own products, so you see orders the way your team would.",
          ],
        },
        {
          h: "Already have an account?",
          p: ["Log in to reach your orders. If you cannot get in, reply to any email you have had from us."],
        },
        {
          h: "Questions about your data",
          p: [
            "To ask what information we hold, or to have it corrected or deleted, book a call or reply to any email you have had from us. The privacy page explains what we handle and why.",
          ],
        },
      ],
      actions: true,
    },
    el: {
      label: "// Επικοινωνία",
      title: "Μιλήστε μαζί μας.",
      intro:
        "Ο πιο γρήγορος τρόπος επικοινωνίας είναι να κλείσετε ένα demo τριάντα λεπτών. Επιλέξτε την ώρα που σας εξυπηρετεί και θα σας καλέσουμε.",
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
            "Συνδεθείτε για να δείτε τις παραγγελίες σας. Αν δεν μπορείτε να συνδεθείτε, απαντήστε σε οποιοδήποτε email σάς έχουμε στείλει.",
          ],
        },
        {
          h: "Ερωτήσεις για τα δεδομένα σας",
          p: [
            "Για να μάθετε ποια στοιχεία διατηρούμε, ή για διόρθωση ή διαγραφή τους, κλείστε μια κλήση ή απαντήστε σε οποιοδήποτε email σάς έχουμε στείλει. Η πολιτική απορρήτου εξηγεί τι διαχειριζόμαστε και γιατί.",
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
      intro: "This page explains what information Order Inbox handles, why, and what you can do about it.",
      sections: [
        {
          h: "Who we are",
          p: [
            "Order Inbox is a service that turns the orders food wholesalers receive into draft sales orders for their ERP. You can reach us through the contact page.",
          ],
        },
        {
          h: "Two kinds of information",
          p: [
            "Information about you, as a visitor to this site or the holder of an account. We decide how this is used, and this page describes it.",
            "Order information that a wholesaler sends through the service. We handle it only to provide the service to that wholesaler, on their instructions, and the wholesaler remains responsible for it. If you are a customer of a wholesaler and have a question about your orders, please ask them first.",
          ],
        },
        {
          h: "How the GDPR applies",
          p: [
            "This page is written to meet the EU General Data Protection Regulation (GDPR) and, in the United Kingdom, the UK GDPR.",
            "For information about you as a visitor or account holder, Order Inbox is the controller. For the order information a wholesaler sends through the service, the wholesaler is the controller and Order Inbox is the processor.",
            "Our legal bases are: carrying out our agreement with you (accounts and the service itself), our legitimate interests (keeping the service secure and answering enquiries), and our legal obligations.",
            "Before a trial starts, we sign a data processing agreement with the wholesaler. It sets out what we may do with their order information, and nothing else is done with it.",
          ],
        },
        {
          h: "What we handle",
          p: [
            "- Account details: your name, email address, company and role.",
            "- Sign-in: if you sign in with Google, we receive your name and email address from Google.",
            "- Order content: the messages, emails, attachments (Excel files, PDFs, photos) and voice notes that carry an order, the text made from them, and the draft orders that result.",
            "- The names and contact details of a wholesaler’s customers, as they appear in orders and in the customer list.",
            "- The wholesaler’s product list: products, units and codes.",
            "- Demo bookings: your name, email address and the time you chose, made through Google Calendar.",
            "- A sign-in cookie that keeps you logged in.",
            "We do not use advertising or analytics cookies, and we do not track you across other sites.",
          ],
        },
        {
          h: "Why we handle it",
          p: [
            "To provide the service: to read orders, match them to products, prepare drafts and show them to the wholesaler’s team for approval. To run accounts and keep them secure. To answer you when you contact us. To meet legal obligations.",
            "We do not sell information, and we do not use it for advertising. We use a wholesaler’s orders only to provide the service to that wholesaler.",
          ],
        },
        {
          h: "Automated reading, and a person’s approval",
          p: [
            "Orders are read by automated systems, including language and speech models provided by other companies, to turn them into draft order lines. Nothing is sent to the ERP or to a customer until a person on the wholesaler’s team approves it.",
          ],
        },
        {
          h: "Other companies that handle it for us",
          p: [
            "We use a small number of service providers to run Order Inbox. They handle information only on our instructions:",
            "- hosting and database providers, with the database and stored files held in the European Union;",
            "- an email provider, for receiving and sending email;",
            "- providers of the automated reading described above;",
            "- a sign-in provider and a calendar provider, for logging in and for demo bookings.",
            "Some of these providers are based outside the European Union and may process information there. A wholesaler using the service can ask us for the current list of providers at any time.",
          ],
        },
        {
          h: "How long we keep it",
          p: [
            "We keep account and order information while the account is in use. When a wholesaler stops using the service, we delete their order information on request.",
          ],
        },
        {
          h: "Your rights under the GDPR",
          p: [
            "You can ask to see the information we hold about you, to have it corrected or deleted, to limit or object to its use, or to receive a copy. Contact us and we will answer.",
            "You can also complain to a data protection authority: in Greece, the Hellenic Data Protection Authority (dpa.gr); in the United Kingdom, the Information Commissioner’s Office (ico.org.uk).",
          ],
        },
        { h: "Changes", p: ["When this page changes, we update the date at the top."] },
      ],
    },
    el: {
      label: "// Πολιτική απορρήτου",
      title: "Πολιτική απορρήτου",
      updated: "Τελευταία ενημέρωση: 29 Δεκεμβρίου 2026",
      intro:
        "Η σελίδα αυτή εξηγεί ποια στοιχεία διαχειρίζεται το Order Inbox, για ποιον λόγο, και τι μπορείτε να κάνετε εσείς.",
      sections: [
        {
          h: "Ποιοι είμαστε",
          p: [
            "Το Order Inbox είναι μια υπηρεσία που μετατρέπει τις παραγγελίες που λαμβάνουν οι προμηθευτές τροφίμων σε προσχέδια παραγγελιών πώλησης για το ERP τους. Μπορείτε να επικοινωνήσετε μαζί μας από τη σελίδα επικοινωνίας.",
          ],
        },
        {
          h: "Δύο είδη στοιχείων",
          p: [
            "Στοιχεία που αφορούν εσάς, ως επισκέπτη του site ή κάτοχο λογαριασμού. Για αυτά αποφασίζουμε εμείς πώς χρησιμοποιούνται, και περιγράφονται σε αυτή τη σελίδα.",
            "Στοιχεία παραγγελιών που στέλνει ένας προμηθευτής μέσω της υπηρεσίας. Τα διαχειριζόμαστε μόνο για να παρέχουμε την υπηρεσία στον συγκεκριμένο προμηθευτή, σύμφωνα με τις οδηγίες του, και υπεύθυνος για αυτά παραμένει ο προμηθευτής. Αν είστε πελάτης προμηθευτή και έχετε απορία για τις παραγγελίες σας, απευθυνθείτε πρώτα σε εκείνον.",
          ],
        },
        {
          h: "Πώς εφαρμόζεται ο GDPR",
          p: [
            "Η σελίδα αυτή έχει συνταχθεί σύμφωνα με τον Γενικό Κανονισμό Προστασίας Δεδομένων της ΕΕ (GDPR) και, για το Ηνωμένο Βασίλειο, τον UK GDPR.",
            "Για τα στοιχεία που αφορούν εσάς ως επισκέπτη ή κάτοχο λογαριασμού, υπεύθυνος επεξεργασίας είναι το Order Inbox. Για τα στοιχεία παραγγελιών που στέλνει ένας προμηθευτής μέσω της υπηρεσίας, υπεύθυνος επεξεργασίας είναι ο προμηθευτής και το Order Inbox είναι ο εκτελών την επεξεργασία.",
            "Οι νομικές βάσεις της επεξεργασίας είναι: η εκτέλεση της συμφωνίας μας μαζί σας (λογαριασμοί και η ίδια η υπηρεσία), τα έννομα συμφέροντά μας (ασφάλεια της υπηρεσίας και απάντηση σε αιτήματα) και οι νομικές μας υποχρεώσεις.",
            "Πριν ξεκινήσει μια δοκιμή, υπογράφουμε με τον προμηθευτή σύμβαση επεξεργασίας δεδομένων. Η σύμβαση ορίζει τι επιτρέπεται να κάνουμε με τα στοιχεία των παραγγελιών του, και δεν γίνεται τίποτα πέρα από αυτά.",
          ],
        },
        {
          h: "Τι διαχειριζόμαστε",
          p: [
            "- Στοιχεία λογαριασμού: όνομα, email, επιχείρηση και ρόλος.",
            "- Σύνδεση: αν συνδέεστε με Google, λαμβάνουμε από την Google το όνομα και το email σας.",
            "- Περιεχόμενο παραγγελιών: τα μηνύματα, τα email, τα συνημμένα (αρχεία Excel, PDF, φωτογραφίες) και τα ηχητικά μηνύματα που περιέχουν μια παραγγελία, το κείμενο που προκύπτει από αυτά και τα προσχέδια παραγγελιών.",
            "- Ονόματα και στοιχεία επικοινωνίας των πελατών του προμηθευτή, όπως εμφανίζονται στις παραγγελίες και στη λίστα πελατών.",
            "- Τον κατάλογο ειδών του προμηθευτή: είδη, μονάδες μέτρησης και κωδικούς.",
            "- Κρατήσεις demo: όνομα, email και την ώρα που επιλέξατε, μέσω Google Calendar.",
            "- Ένα cookie σύνδεσης, που σας κρατά συνδεδεμένους.",
            "Δεν χρησιμοποιούμε cookies διαφήμισης ή στατιστικών και δεν σας παρακολουθούμε σε άλλα site.",
          ],
        },
        {
          h: "Γιατί τα διαχειριζόμαστε",
          p: [
            "Για να παρέχουμε την υπηρεσία: ανάγνωση παραγγελιών, αντιστοίχιση με είδη, ετοιμασία προσχεδίων και εμφάνισή τους στην ομάδα του προμηθευτή για έγκριση. Για τη λειτουργία και την ασφάλεια των λογαριασμών. Για να σας απαντάμε όταν επικοινωνείτε μαζί μας. Για την τήρηση των νομικών μας υποχρεώσεων.",
            "Δεν πουλάμε στοιχεία και δεν τα χρησιμοποιούμε για διαφήμιση. Τις παραγγελίες ενός προμηθευτή τις χρησιμοποιούμε μόνο για να παρέχουμε την υπηρεσία σε εκείνον.",
          ],
        },
        {
          h: "Αυτόματη ανάγνωση και έγκριση από άνθρωπο",
          p: [
            "Οι παραγγελίες διαβάζονται από αυτοματοποιημένα συστήματα, μεταξύ των οποίων γλωσσικά μοντέλα και μοντέλα αναγνώρισης ομιλίας τρίτων εταιρειών, ώστε να μετατραπούν σε γραμμές προσχεδίου παραγγελίας. Τίποτα δεν αποστέλλεται στο ERP ή σε πελάτη αν δεν το εγκρίνει άνθρωπος της ομάδας του προμηθευτή.",
          ],
        },
        {
          h: "Άλλες εταιρείες που τα διαχειρίζονται για λογαριασμό μας",
          p: [
            "Για τη λειτουργία του Order Inbox χρησιμοποιούμε λίγους παρόχους υπηρεσιών. Διαχειρίζονται στοιχεία μόνο σύμφωνα με τις οδηγίες μας:",
            "- παρόχους φιλοξενίας και βάσης δεδομένων, με τη βάση δεδομένων και τα αποθηκευμένα αρχεία εντός Ευρωπαϊκής Ένωσης·",
            "- πάροχο email, για τη λήψη και την αποστολή μηνυμάτων·",
            "- παρόχους της αυτόματης ανάγνωσης που περιγράφεται παραπάνω·",
            "- πάροχο σύνδεσης και πάροχο ημερολογίου, για τη σύνδεση και τις κρατήσεις demo.",
            "Ορισμένοι από αυτούς τους παρόχους έχουν έδρα εκτός Ευρωπαϊκής Ένωσης και ενδέχεται να επεξεργάζονται στοιχεία εκεί. Κάθε προμηθευτής που χρησιμοποιεί την υπηρεσία μπορεί να μας ζητήσει οποιαδήποτε στιγμή την τρέχουσα λίστα παρόχων.",
          ],
        },
        {
          h: "Για πόσο καιρό τα διατηρούμε",
          p: [
            "Διατηρούμε τα στοιχεία λογαριασμού και παραγγελιών όσο ο λογαριασμός χρησιμοποιείται. Όταν ένας προμηθευτής σταματήσει να χρησιμοποιεί την υπηρεσία, διαγράφουμε τα στοιχεία των παραγγελιών του εφόσον το ζητήσει.",
          ],
        },
        {
          h: "Τα δικαιώματά σας βάσει του GDPR",
          p: [
            "Μπορείτε να ζητήσετε να δείτε τα στοιχεία που διατηρούμε για εσάς, να διορθωθούν ή να διαγραφούν, να περιοριστεί η χρήση τους ή να εναντιωθείτε σε αυτήν, ή να λάβετε αντίγραφο. Επικοινωνήστε μαζί μας και θα σας απαντήσουμε.",
            "Μπορείτε επίσης να υποβάλετε καταγγελία σε αρχή προστασίας δεδομένων: στην Ελλάδα, στην Αρχή Προστασίας Δεδομένων Προσωπικού Χαρακτήρα (dpa.gr)· στο Ηνωμένο Βασίλειο, στο Information Commissioner’s Office (ico.org.uk).",
          ],
        },
        { h: "Αλλαγές", p: ["Όταν αλλάζει αυτή η σελίδα, ενημερώνουμε την ημερομηνία στην αρχή της."] },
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
          p: ["When these terms change, we update the date at the top. To ask about them, use the contact page."],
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
