// The colour a page sits on. The header reads it too, so the bar and the top of
// the page are one field. It is reset when the page goes.
import { useEffect } from 'react';

export default function useField(field, page) {
  useEffect(() => {
    const st = document.documentElement.style;
    st.setProperty('--field', field);
    if (page) st.setProperty('--page', page);
    return () => { st.removeProperty('--field'); st.removeProperty('--page'); };
  }, [field, page]);
}
