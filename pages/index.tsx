import { useEffect, useState } from 'react';

interface Pack {
  id: string;
  pack_name: string;
  location: string;
  organizer_name: string;
  dog_breeds: string;
  schedule: string;
}

// Static Austin 'Coming Soon' packs for empty state
const AUSTIN_COMING_SOON_PACKS = [
  {
    pack_name: 'Zilker Park Social Pups',
    location: 'Zilker, Austin, TX',
    organizer_name: 'Alex Hopes',
    dog_breeds: 'All breeds welcome',
    schedule: 'Weekends 10AM - 11AM'
  },
  {
    pack_name: 'Downtown Dog Walkers',
    location: 'Downtown, Austin, TX',
    organizer_name: 'Jennifer Burns',
    dog_breeds: 'Small to Medium breeds',
    schedule: 'Wednesdays 6PM - 7PM'
  },
  {
    pack_name: 'East Austin Adventure Pack',
    location: 'East Austin, TX',
    organizer_name: 'Bree',
    dog_breeds: 'Active breeds preferred',
    schedule: 'Daily 7AM - 8AM'
  }
];

export default function Home() {
  const [packs, setPacks] = useState<Pack[] | null>(null);
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    pack_name: '',
    location: '',
    organizer_name: '',
    dog_breeds: '',
    schedule: '',
  });
  const [formSuccess, setFormSuccess] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    async function fetchPacks() {
      try {
        const res = await fetch('https://app.baget.ai/api/public/databases/193dc0d2-97aa-43df-99c3-be2c84a07f15/rows');
        const data = await res.json();
        setPacks(data);
      } catch (e) {
        setPacks([]); // Treat error as empty list
      }
    }
    fetchPacks();
  }, []);

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }

  async function handleSubmit() {
    setFormSuccess('');
    setFormError('');
    const { pack_name, location, organizer_name, dog_breeds, schedule } = formData;
    if (!pack_name || !location || !organizer_name || !schedule) {
      setFormError('Please fill all required fields.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('https://app.baget.ai/api/public/databases/193dc0d2-97aa-43df-99c3-be2c84a07f15/rows', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ data: formData }),
      });
      if (!res.ok) throw new Error('Failed to submit');
      setFormSuccess('Pack created successfully! You will see it listed shortly.');
      setFormData({ pack_name: '', location: '', organizer_name: '', dog_breeds: '', schedule: '' });
      setStep(1);
      // Refresh packs list
      const res2 = await fetch('https://app.baget.ai/api/public/databases/193dc0d2-97aa-43df-99c3-be2c84a07f15/rows');
      const data2 = await res2.json();
      setPacks(data2);
    } catch (error) {
      setFormError('Failed to create pack. Please try again.');
    }
    setSubmitting(false);
  }

  return (
    <main className="max-w-4xl mx-auto px-6 py-10 font-roboto">
      <h1 className="text-4xl font-bold mb-8 text-center text-trail-green">TailTrail Neighborhood Packs</h1>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">Active Packs Near You</h2>
        {packs === null && <p>Loading packs...</p>}

        {packs && packs.length === 0 && (
          <>
            <p className="mb-4">No neighborhood packs are live yet in your area.</p>
            <h3 className="text-xl font-semibold mb-2">Coming Soon in Austin</h3>
            <ul className="space-y-3">
              {AUSTIN_COMING_SOON_PACKS.map((pack, idx) => (
                <li key={idx} className="border rounded p-4 shadow-sm">
                  <strong>{pack.pack_name}</strong>
                  <p>{pack.location}</p>
                  <p>Organizer: {pack.organizer_name}</p>
                  <p>Breeds: {pack.dog_breeds}</p>
                  <p>Schedule: {pack.schedule}</p>
                </li>
              ))}
            </ul>
          </>
        )}

        {packs && packs.length > 0 && (
          <ul className="space-y-4">
            {packs.map((pack) => (
              <li key={pack.id} className="border rounded p-4 shadow hover:shadow-lg transition">
                <h3 className="text-xl font-semibold text-trail-green mb-1">{pack.pack_name}</h3>
                <p><strong>Location:</strong> {pack.location}</p>
                <p><strong>Organizer:</strong> {pack.organizer_name}</p>
                <p><strong>Breeds:</strong> {pack.dog_breeds}</p>
                <p><strong>Schedule:</strong> {pack.schedule}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="border-t pt-8">
        <h2 className="text-2xl font-semibold mb-4">Start a New Pack</h2>

        {formSuccess && <p className="text-green-600 mb-4">{formSuccess}</p>}
        {formError && <p className="text-red-600 mb-4">{formError}</p>}

        {step === 1 && (
          <>
            <label className="block mb-2 font-semibold" htmlFor="pack_name">Pack Name *</label>
            <input
              id="pack_name"
              name="pack_name"
              type="text"
              className="border rounded w-full p-2 mb-4"
              value={formData.pack_name}
              onChange={handleInputChange}
              placeholder="Ex: Zilker Social Pups"
              required
            />

            <label className="block mb-2 font-semibold" htmlFor="location">Location *</label>
            <input
              id="location"
              name="location"
              type="text"
              className="border rounded w-full p-2 mb-4"
              value={formData.location}
              onChange={handleInputChange}
              placeholder="Ex: Zilker Park, Austin, TX"
              required
            />

            <button
              type="button"
              onClick={() => setStep(2)}
              className="bg-trail-green text-white py-2 px-6 rounded hover:bg-trail-green-dark transition"
              disabled={!formData.pack_name || !formData.location}
            >
              Next
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <label className="block mb-2 font-semibold" htmlFor="organizer_name">Organizer Name *</label>
            <input
              id="organizer_name"
              name="organizer_name"
              type="text"
              className="border rounded w-full p-2 mb-4"
              value={formData.organizer_name}
              onChange={handleInputChange}
              placeholder="Your full name"
              required
            />

            <label className="block mb-2 font-semibold" htmlFor="dog_breeds">Dog Breeds (optional)</label>
            <input
              id="dog_breeds"
              name="dog_breeds"
              type="text"
              className="border rounded w-full p-2 mb-4"
              value={formData.dog_breeds}
              onChange={handleInputChange}
              placeholder="Ex: Small breeds, reactive dogs, all breeds"
            />

            <label className="block mb-2 font-semibold" htmlFor="schedule">Schedule *</label>
            <input
              id="schedule"
              name="schedule"
              type="text"
              className="border rounded w-full p-2 mb-4"
              value={formData.schedule}
              onChange={handleInputChange}
              placeholder="Ex: Weekdays 7AM - 8AM, Weekends 10AM - 11AM"
              required
            />

            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-6 py-2 border rounded hover:bg-gray-200 transition"
              >
                Back
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                className="bg-trail-green text-white py-2 px-6 rounded hover:bg-trail-green-dark transition"
                disabled={submitting || !formData.organizer_name || !formData.schedule}
              >
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </>
        )}
      </section>

      <style jsx>{`
        .font-roboto {
          font-family: Roboto, sans-serif;
        }
        .text-trail-green {
          color: #2D5A27;
        }
        .bg-trail-green {
          background-color: #2D5A27;
        }
        .bg-trail-green-dark {
          background-color: #264b21;
        }
      `}</style>
    </main>
  );
}
