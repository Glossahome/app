# Petrino Order - Σύστημα Παραγγελιών Εστιατορίου

Ένα ολοκληρωμένο σύστημα POS (Point of Sale) για εστιατόρια με υποστήριξη:
- 25 Τραπέζια
- Wireless παραγγελίες από σερβιτόρους
- Kitchen Display System (KDS)
- Bar Display System
- Θερμικός εκτυπωτής ESC/POS
- Admin Panel διαχείρισης
- Real-time WebSocket updates
- Πλήρως στα Ελληνικά

## Χαρακτηριστικά

### Για Σερβιτόρους
- ✅ Login με PIN κωδικό (4-6 ψηφία)
- ✅ Επιλογή τραπεζιού (25 τραπέζια)
- ✅ Παραγγελία προϊόντων με υποκατηγορίες/modifiers
- ✅ Προσθήκη σημειώσεων σε κάθε προϊόν
- ✅ Split bill (μελλοντικά)
- ✅ Real-time ενημέρωση κατάστασης τραπεζιών

### Kitchen Display System (KDS)
- ✅ Real-time προβολή παραγγελιών κουζίνας
- ✅ Ήχος ειδοποίησης για νέες παραγγελίες
- ✅ Φίλτρα: Όλες / Νέες / Σε Προετοιμασία / Έτοιμες
- ✅ Ενημέρωση κατάστασης παραγγελιών
- ✅ Εμφάνιση χρόνου που πέρασε από την παραγγελία

### Bar Display System
- ✅ Ξεχωριστή οθόνη για το μπαρ
- ✅ Εμφάνιση μόνο παραγγελιών μπαρ (ποτά, καφέδες)
- ✅ Ίδια λειτουργικότητα με KDS

### Admin Panel
- ✅ Διαχείριση Προϊόντων (CRUD με φωτογραφίες)
- ✅ Διαχείριση Κατηγοριών (Κουζίνα/Μπαρ)
- ✅ Διαχείριση Υποκατηγοριών/Modifiers
- ✅ Διαχείριση Σερβιτόρων
- ✅ Ρυθμίσεις Εκτυπωτή
- ✅ Ρυθμίσεις Συστήματος

### Εκτύπωση
- ✅ Υποστήριξη ESC/POS θερμικών εκτυπωτών
- ✅ Αυτόματη εκτύπωση παραγγελιών
- ✅ Εκτύπωση με όλα τα στοιχεία (προϊόντα, modifiers, σημειώσεις)

## Τεχνολογίες

### Backend
- **FastAPI** - Python web framework
- **MongoDB** - NoSQL βάση δεδομένων
- **Motor** - Async MongoDB driver
- **WebSocket** - Real-time επικοινωνία
- **python-escpos** - ESC/POS εκτυπωτής

### Frontend
- **React** - UI library
- **React Router** - Routing
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **Socket.IO** - WebSocket client
- **Lucide React** - Icons
- **Sonner** - Toast notifications

## Εγκατάσταση σε Windows

### Απαιτήσεις
- Python 3.11+
- Node.js 18+
- MongoDB
- Git

### Βήματα Εγκατάστασης

1. **Clone το repository**
```bash
git clone <repository-url>
cd petrino-order
```

2. **Εγκατάσταση MongoDB**
   - Κατεβάστε το MongoDB Community Server από: https://www.mongodb.com/try/download/community
   - Εγκαταστήστε με default settings
   - Το MongoDB θα τρέχει στο `mongodb://localhost:27017`

3. **Backend Setup**
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

4. **Frontend Setup**
```bash
cd frontend
yarn install
# ή npm install
```

5. **Environment Variables**

Backend `.env` (ήδη configured):
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=petrino_order
CORS_ORIGINS=*
```

Frontend `.env`:
```
REACT_APP_BACKEND_URL=http://localhost:8001
```

6. **Εκκίνηση Εφαρμογής**

Σε ξεχωριστά terminals:

```bash
# Terminal 1 - MongoDB (αν δεν τρέχει ήδη)
mongod

# Terminal 2 - Backend
cd backend
venv\Scripts\activate
uvicorn server:app --host 0.0.0.0 --port 8001 --reload

# Terminal 3 - Frontend
cd frontend
yarn start
```

7. **Αρχικοποίηση Βάσης**
   - Ανοίξτε browser στο `http://localhost:3000`
   - Η βάση θα αρχικοποιηθεί αυτόματα με:
     - 25 τραπέζια
     - Default waiter: Admin (PIN: 1234)
     - Sample κατηγορίες

## Χρήση

### Login
- Default PIN: **1234** (Admin waiter)
- Για νέους σερβιτόρους: Admin Panel → Σερβιτόροι → Προσθήκη

### Δημιουργία Παραγγελίας
1. Login με PIN
2. Επιλογή τραπεζιού
3. Προσθήκη προϊόντων με modifiers
4. Αποστολή παραγγελίας

### Kitchen/Bar Display
- Πηγαίνετε στο `/kds` για Kitchen Display
- Πηγαίνετε στο `/bar` για Bar Display
- Ή χρησιμοποιήστε τα κουμπιά στην κάτω μπάρα της σελίδας Tables

### Admin Panel
- Κλικ στο Settings icon (⚙️) στην σελίδα Tables
- Ή πηγαίνετε στο `/admin`

## Ρύθμιση Εκτυπωτή

1. Συνδέστε τον ESC/POS εκτυπωτή στο τοπικό δίκτυο
2. Βρείτε την IP διεύθυνση του εκτυπωτή
3. Admin Panel → Ρυθμίσεις → Εισάγετε IP εκτυπωτή
4. Ενεργοποιήστε "Αυτόματη Εκτύπωση"

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login με PIN

### Tables
- `GET /api/tables` - Όλα τα τραπέζια
- `PUT /api/tables/{id}` - Update τραπέζι

### Orders
- `POST /api/orders` - Δημιουργία παραγγελίας
- `GET /api/orders` - Λίστα παραγγελιών
- `PATCH /api/orders/{id}` - Update κατάσταση

### Products, Categories, Modifiers
- CRUD endpoints για όλα

### WebSocket
- `WS /ws` - Real-time updates

## Troubleshooting

### Backend δεν ξεκινάει
```bash
# Ελέγξτε αν το MongoDB τρέχει
mongosh

# Ελέγξτε το port 8001
netstat -ano | findstr :8001
```

### Frontend δεν φορτώνει
```bash
# Καθαρίστε cache
yarn cache clean
rm -rf node_modules
yarn install
```

### Εκτυπωτής δεν λειτουργεί
- Βεβαιωθείτε ότι η IP είναι σωστή
- Ελέγξτε firewall settings
- Δοκιμάστε ping στον εκτυπωτή

## Development

### Προσθήκη νέων προϊόντων
Admin Panel → Προϊόντα → Προσθήκη Προϊόντος

### Προσθήκη modifiers
Admin Panel → Υποκατηγορίες → Προσθήκη Υποκατηγορίας

### Προσθήκη σερβιτόρων
Admin Panel → Σερβιτόροι → Προσθήκη Σερβιτόρου

## Σημειώσεις

- Το σύστημα χρησιμοποιεί dark theme για καλύτερη ορατότητα σε περιβάλλον εστιατορίου
- Όλα τα κείμενα είναι στα Ελληνικά
- Real-time updates μέσω WebSocket
- Responsive design για tablets και smartphones
- Υποστηρίζει touch events για ταχύτερη χρήση

## Support

Για βοήθεια ή αναφορά προβλημάτων, επικοινωνήστε με την ομάδα υποστήριξης.

## License

MIT License - Ελεύθερο για εμπορική χρήση

---

**Petrino Order** - Powered by Emergent.sh
