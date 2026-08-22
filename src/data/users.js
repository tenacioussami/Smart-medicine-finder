export const users = [
  { id: 1, name: "Rahim Uddin",    email: "admin@medicinefinder.com",  phone: "+880 1711-111111", role: "Admin",    status: "Active",   joinDate: "2024-01-15", pharmacyId: null },
  { id: 2, name: "Fatima Begum",   email: "consumer@example.com",      phone: "+880 1812-222222", role: "Consumer", status: "Active",   joinDate: "2024-02-20", pharmacyId: null },
  { id: 3, name: "Kamal Hossain",  email: "abc@pharmacy.com",          phone: "+880 1711-123456", role: "Pharmacy", status: "Active",   joinDate: "2023-03-12", pharmacyId: 1 },
  { id: 4, name: "Nasima Akter",   email: "healthplus@pharmacy.com",   phone: "+880 1812-654321", role: "Pharmacy", status: "Active",   joinDate: "2023-06-01", pharmacyId: 2 },
  { id: 5, name: "Sabbir Ahmed",   email: "greencross@pharmacy.com",   phone: "+880 1715-555555", role: "Pharmacy", status: "Active",   joinDate: "2022-11-05", pharmacyId: 5 },
  { id: 6, name: "Karim Hassan",   email: "karim@example.com",         phone: "+880 1911-333333", role: "Consumer", status: "Active",   joinDate: "2024-03-10", pharmacyId: null },
  { id: 7, name: "Nasrin Akter",   email: "nasrin@example.com",        phone: "+880 1614-444444", role: "Consumer", status: "Inactive", joinDate: "2024-04-05", pharmacyId: null },
];

export const mockAdmin    = users[0];
export const mockConsumer = users[1];
export const mockPharmacy = users[2]; // owns pharmacyId 1
