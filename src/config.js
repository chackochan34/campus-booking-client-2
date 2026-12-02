// Edit this file to match your college. Everything on the site reads from here.
export const COLLEGE = {
  name: 'Meridian College of Arts and Science',
  portal: 'Facility Booking Portal',
  address: 'College Road, Kochi, Kerala 682 001',
  phone: '+91 484 000 0000',
  email: 'facilities@college.edu',
  hours: 'Facilities are open 8 am to 8 pm, every day',
};

// Who may request bookings. Students and visitors can only view availability.
export const BOOK_ROLES = ['faculty', 'incharge', 'admin'];
// Visitors who are not signed in are sent to the sign-in page when they try to book.
export const mayBook = (user) => !user || BOOK_ROLES.includes(user.role);

// Sample notices for the home page. "offset" is the number of days from today.
export const NOTICES = [
  { offset: 2, title: 'Chemistry Lab closed for equipment maintenance', note: 'Booking is blocked for the day.' },
  { offset: 5, title: 'Auditorium requests need the in-charge’s approval', note: 'Submit event requests at least three days ahead.' },
  { offset: 9, title: 'Playground floodlights are being serviced', note: 'Some evening slots may move.' },
];
