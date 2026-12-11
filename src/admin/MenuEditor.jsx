import { useState } from 'react'
import { useStore } from '../store.jsx'
import { useToast } from '../components/Toast.jsx'
import { Plus, Trash } from '../components/Icons.jsx'

const id = () => Math.random().toString(36).slice(2, 9)

export default function MenuEditor() {
  const { state, actions } = useStore()
  const toast = useToast()
  const [newCat, setNewCat] = useState('')
  const menu = state.menu

  const setCat = (cid, fn) => actions.setMenu(menu.map((c) => (c.id === cid ? fn(c) : c)))
  const setItem = (cid, iid, patch) => setCat(cid, (c) => ({ ...c, items: c.items.map((i) => (i.id === iid ? { ...i, ...patch } : i)) }))

  const addCat = (e) => {
    e.preventDefault()
    if (!newCat.trim()) return
    actions.setMenu([...menu, { id: id(), name: newCat.trim(), items: [] }])
    setNewCat('')
    toast('Kategori eklendi')
  }

  return (
    <div className="page">
      <div className="page__head"><h1 className="h1">Menü</h1></div>
      <p className="muted page__intro">Değişiklikler mekan sayfasına anında yansır.</p>

      <div className="stack">
        {menu.map((cat) => (
          <section key={cat.id} className="panel">
            <div className="cathead">
              <input className="cathead__name" value={cat.name} onChange={(e) => setCat(cat.id, (c) => ({ ...c, name: e.target.value }))} aria-label="Kategori adı" />
              <button
                className="iconbtn"
                onClick={() => { actions.setMenu(menu.filter((c) => c.id !== cat.id)); toast(`${cat.name} kategorisi silindi`) }}
                aria-label={`${cat.name} kategorisini sil`}
              ><Trash /></button>
            </div>
            <ul className="items">
              {cat.items.map((it) => (
                <li key={it.id}>
                  <input value={it.name} onChange={(e) => setItem(cat.id, it.id, { name: e.target.value })} aria-label="Ürün adı" className="items__name" />
                  <input value={it.desc} onChange={(e) => setItem(cat.id, it.id, { desc: e.target.value })} aria-label="Açıklama" placeholder="Açıklama" className="items__desc" />
                  <label className="items__price">
                    <input type="number" min="0" value={it.price} onChange={(e) => setItem(cat.id, it.id, { price: Number(e.target.value) })} aria-label="Fiyat" />
                    <span>₺</span>
                  </label>
                  <button className="iconbtn" onClick={() => setCat(cat.id, (c) => ({ ...c, items: c.items.filter((i) => i.id !== it.id) }))} aria-label={`${it.name} ürününü sil`}><Trash /></button>
                </li>
              ))}
            </ul>
            <button className="link" onClick={() => setCat(cat.id, (c) => ({ ...c, items: [...c.items, { id: id(), name: 'Yeni ürün', desc: '', price: 0 }] }))}>
              <Plus width={16} height={16} />Ürün ekle
            </button>
          </section>
        ))}

        <form className="panel inlineform" onSubmit={addCat}>
          <label className="field"><span>Yeni kategori</span><input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="Tatlılar" /></label>
          <button className="btn btn--dark" type="submit">Kategori ekle</button>
        </form>
      </div>
    </div>
  )
}
