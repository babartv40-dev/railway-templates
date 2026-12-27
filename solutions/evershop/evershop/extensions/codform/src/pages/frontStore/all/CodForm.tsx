import React, { useEffect, useState } from 'react';

const WILAYAS = ['أدرار','الشلف','الأغواط','أم البواقي','باتنة','بجاية','بسكرة','بشار','البليدة','البويرة','تمنراست','تبسة','تلمسان','تيارت','تيزي وزو','الجزائر','الجلفة','جيجل','سطيف','سعيدة','سكيكدة','سيدي بلعباس','عنابة','قالمة','قسنطينة','المدية','مستغانم','المسيلة','معسكر','ورقلة','وهران','البيض','إليزي','برج بوعريريج','بومرداس','الطارف','تندوف','تيسمسيلت','الوادي','خنشلة','سوق أهراس','تيبازة','ميلة','عين الدفلى','النعامة','عين تموشنت','غرداية','غليزان','تيميمون','برج باجي مختار','أولاد جلال','بني عباس','عين صالح','عين قزام','تقرت','جانت','المغير','المنيعة'];
const METHODS: any = {
  home: { code: 'cf2f6a24-832f-4c19-8740-8803d5d14099', fee: 600, label: 'توصيل للمنزل' },
  office: { code: '7d4e2798-eb69-47e4-be8a-a0ad805e5fb4', fee: 400, label: 'توصيل للمكتب' }
};

async function api(path: string, data: any) {
  const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j && j.error && j.error.message) || 'حدث خطأ، حاول مرة أخرى');
  return j.data;
}

export default function CodForm() {
  const [show, setShow] = useState(false);
  const [sku, setSku] = useState('');
  const [price, setPrice] = useState(0);
  const [form, setForm] = useState({ name: '', phone: '', wilaya: '16', commune: '', address: '', note: '', delivery: 'home', qty: 1 });
  const [state, setState] = useState('');
  const [done, setDone] = useState('');

  useEffect(() => {
    let tries = 0;
    const timer = setInterval(() => {
    tries++;
    const text = document.body.innerText || '';
    const html = document.documentElement.innerHTML || '';
    const skuMatch = html.match(/"sku":"([A-Za-z0-9][A-Za-z0-9-_]*)"/) || text.match(/(?:SKU|الرمز)\s*:?\s*\n?\s*([A-Za-z0-9][A-Za-z0-9-_]*)/);
    const priceMatch = html.match(/"price":\{"regular":\{"value":([\d.]+)/) || text.match(/([\d,]+\.\d{2})\s*د\.ج/);
    if (skuMatch && priceMatch && text.indexOf('أضف إلى السلة') >= 0) {
      setSku(skuMatch[1]);
      setPrice(parseFloat(priceMatch[1].replace(/,/g, '')));
      setShow(true);
      clearInterval(timer);
    }
    if (tries > 20) clearInterval(timer);
    }, 300);
    return () => clearInterval(timer);
  }, []);

  
  const fee = METHODS[form.delivery].fee;
  const total = price * form.qty + fee;
  const set = (k: string, v: any) => setForm({ ...form, [k]: v });

  async function submit(e: any) {
    e.preventDefault();
    if (!/^0[567]\d{8}$/.test(form.phone.replace(/\s/g, ''))) { setState('أدخل رقم هاتف جزائري صحيح يبدأ بـ 05 أو 06 أو 07'); return; }
    setState('جارٍ تأكيد الطلب...');
    try {
      const email = form.phone.replace(/\s/g, '') + '@cod.dz';
      const cart = await api('/api/carts', { items: [{ sku, qty: form.qty }], customer_full_name: form.name, customer_email: email });
      const cid = cart.cartId || cart.uuid;
      const addr = { recipient: form.name, telephone: form.phone, address_line_1: form.address || form.commune, locality: form.commune, administrative_area: 'DZ-' + form.wilaya.padStart(2, '0'), postal_code: '16000', country: 'DZ' };
      await api('/api/carts/' + cid + '/addresses', { type: 'shipping', address: addr });
      await api('/api/carts/' + cid + '/addresses', { type: 'billing', address: addr });
      await api('/api/carts/' + cid + '/contacts', { email });
      await api('/api/carts/' + cid + '/shippingMethods', { method_code: METHODS[form.delivery].code, provider_code: 'core' });
      await api('/api/carts/' + cid + '/paymentMethods', { method_code: 'cod', method_name: 'الدفع عند الاستلام' });
      const order = await api('/api/carts/' + cid + '/checkout', { cart_id: cid, customer: { email } });
      setDone('تم استلام طلبك رقم ' + order.order_number + '. سنتصل بك على ' + form.phone + ' للتأكيد، والدفع عند الاستلام.');
      setState('');
    } catch (err: any) { setState(err.message || 'حدث خطأ'); }
  }

  const input = { width: '100%', padding: '12px', border: '1px solid #ccc', borderRadius: '8px', marginBottom: '10px', fontSize: '16px' } as any;
  return (
    <div style={{ display: show ? 'block' : 'none', maxWidth: '640px', margin: '24px auto', padding: '20px', border: '2px solid #16a34a', borderRadius: '12px', background: '#f0fdf4' }}>
      <h2 style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '4px' }}>اطلب الآن — الدفع عند الاستلام</h2>
      <p style={{ color: '#555', marginBottom: '14px' }}>عمّر المعلومات وسنتصل بك للتأكيد قبل الشحن</p>
      {done ? <p style={{ color: '#15803d', fontWeight: 'bold', fontSize: '17px' }}>{done}</p> : (
        <form onSubmit={submit}>
          <input style={input} required placeholder="الاسم الكامل" value={form.name} onChange={(e) => set('name', e.target.value)} />
          <input style={input} required placeholder="رقم الهاتف (مثال 0550000000)" inputMode="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
          <select style={input} value={form.wilaya} onChange={(e) => set('wilaya', e.target.value)}>
            {WILAYAS.map((w, i) => <option key={i} value={String(i + 1)}>{i + 1} - {w}</option>)}
          </select>
          <input style={input} required placeholder="البلدية" value={form.commune} onChange={(e) => set('commune', e.target.value)} />
          <input style={input} placeholder="العنوان (الحي، الشارع...)" value={form.address} onChange={(e) => set('address', e.target.value)} />
          <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
            <label style={{ flex: 1, border: '1px solid #ccc', borderRadius: '8px', padding: '10px', background: form.delivery === 'home' ? '#dcfce7' : '#fff' }}>
              <input type="radio" name="delivery" checked={form.delivery === 'home'} onChange={() => set('delivery', 'home')} /> توصيل للمنزل — 600 د.ج
            </label>
            <label style={{ flex: 1, border: '1px solid #ccc', borderRadius: '8px', padding: '10px', background: form.delivery === 'office' ? '#dcfce7' : '#fff' }}>
              <input type="radio" name="delivery" checked={form.delivery === 'office'} onChange={() => set('delivery', 'office')} /> توصيل للمكتب — 400 د.ج
            </label>
          </div>
          <label>الكمية
            <input style={input} type="number" min="1" max="20" value={form.qty} onChange={(e) => set('qty', Math.max(1, parseInt(e.target.value) || 1))} />
          </label>
          <input style={input} placeholder="ملاحظة (اختياري)" value={form.note} onChange={(e) => set('note', e.target.value)} />
          <div style={{ background: '#fff', borderRadius: '8px', padding: '12px', marginBottom: '12px', lineHeight: '1.9' }}>
            <div>سعر المنتج: {price.toFixed(2)} د.ج × {form.qty}</div>
            <div>التوصيل: {fee} د.ج</div>
            <div style={{ fontWeight: 'bold', fontSize: '18px' }}>المجموع عند الاستلام: {total.toFixed(2)} د.ج</div>
          </div>
          {state && <p style={{ color: '#b91c1c', marginBottom: '10px' }}>{state}</p>}
          <button type="submit" style={{ width: '100%', padding: '14px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer' }}>تأكيد الطلب</button>
        </form>
      )}
    </div>
  );
}

export const layout = { areaId: 'productPageMiddleRight', sortOrder: 40 };
