import { redirect } from 'next/navigation';

// "Outdoor Games" became "Festival Arena". Keep old links working.
export default function OutdoorGamesRedirect() {
  redirect('/register/festival-arena');
}
