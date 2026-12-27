import React, { useEffect, useState } from 'react';
const WILAYAS = ['أدرار', 'الشلف', 'الأغواط', 'أم البواقي', 'باتنة', 'بجاية', 'بسكرة', 'بشار', 'البليدة', 'البويرة', 'تمنراست', 'تبسة', 'تلمسان', 'تيارت', 'تيزي وزو', 'الجزائر', 'الجلفة', 'جيجل', 'سطيف', 'سعيدة', 'سكيكدة', 'سيدي بلعباس', 'عنابة', 'قالمة', 'قسنطينة', 'المدية', 'مستغانم', 'المسيلة', 'معسكر', 'ورقلة', 'وهران', 'البيض', 'إليزي', 'برج بوعريريج', 'بومرداس', 'الطارف', 'تندوف', 'تيسمسيلت', 'الوادي', 'خنشلة', 'سوق أهراس', 'تيبازة', 'ميلة', 'عين الدفلى', 'النعامة', 'عين تموشنت', 'غرداية', 'غليزان', 'تيميمون', 'برج باجي مختار', 'أولاد جلال', 'بني عباس', 'عين صالح', 'عين قزام', 'تقرت', 'جانت', 'المغير', 'المنيعة'];
const METHODS = {
    home: { code: 'cf2f6a24-832f-4c19-8740-8803d5d14099', fee: 600, label: 'توصيل للمنزل' },
    office: { code: '7d4e2798-eb69-47e4-be8a-a0ad805e5fb4', fee: 400, label: 'توصيل للمكتب' }
};
async function api(path, data) {
    const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok)
        throw new Error((j && j.error && j.error.message) || 'حدث خطأ، حاول مرة أخرى');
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
            if (tries > 20)
                clearInterval(timer);
        }, 300);
        return () => clearInterval(timer);
    }, []);
    const fee = METHODS[form.delivery].fee;
    const total = price * form.qty + fee;
    const set = (k, v) => setForm({ ...form, [k]: v });
    async function submit(e) {
        e.preventDefault();
        if (!/^0[567]\d{8}$/.test(form.phone.replace(/\s/g, ''))) {
            setState('أدخل رقم هاتف جزائري صحيح يبدأ بـ 05 أو 06 أو 07');
            return;
        }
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
        }
        catch (err) {
            setState(err.message || 'حدث خطأ');
        }
    }
    const input = { width: '100%', padding: '12px', border: '1px solid #ccc', borderRadius: '8px', marginBottom: '10px', fontSize: '16px' };
    return (React.createElement("div", { style: { display: show ? 'block' : 'none', maxWidth: '640px', margin: '24px auto', padding: '20px', border: '2px solid #16a34a', borderRadius: '12px', background: '#f0fdf4' } },
        React.createElement("h2", { style: { fontSize: '22px', fontWeight: 'bold', marginBottom: '4px' } }, "\u0627\u0637\u0644\u0628 \u0627\u0644\u0622\u0646 \u2014 \u0627\u0644\u062F\u0641\u0639 \u0639\u0646\u062F \u0627\u0644\u0627\u0633\u062A\u0644\u0627\u0645"),
        React.createElement("p", { style: { color: '#555', marginBottom: '14px' } }, "\u0639\u0645\u0651\u0631 \u0627\u0644\u0645\u0639\u0644\u0648\u0645\u0627\u062A \u0648\u0633\u0646\u062A\u0635\u0644 \u0628\u0643 \u0644\u0644\u062A\u0623\u0643\u064A\u062F \u0642\u0628\u0644 \u0627\u0644\u0634\u062D\u0646"),
        done ? React.createElement("p", { style: { color: '#15803d', fontWeight: 'bold', fontSize: '17px' } }, done) : (React.createElement("form", { onSubmit: submit },
            React.createElement("input", { style: input, required: true, placeholder: "\u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0643\u0627\u0645\u0644", value: form.name, onChange: (e) => set('name', e.target.value) }),
            React.createElement("input", { style: input, required: true, placeholder: "\u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062A\u0641 (\u0645\u062B\u0627\u0644 0550000000)", inputMode: "tel", value: form.phone, onChange: (e) => set('phone', e.target.value) }),
            React.createElement("select", { style: input, value: form.wilaya, onChange: (e) => set('wilaya', e.target.value) }, WILAYAS.map((w, i) => React.createElement("option", { key: i, value: String(i + 1) },
                i + 1,
                " - ",
                w))),
            React.createElement("input", { style: input, required: true, placeholder: "\u0627\u0644\u0628\u0644\u062F\u064A\u0629", value: form.commune, onChange: (e) => set('commune', e.target.value) }),
            React.createElement("input", { style: input, placeholder: "\u0627\u0644\u0639\u0646\u0648\u0627\u0646 (\u0627\u0644\u062D\u064A\u060C \u0627\u0644\u0634\u0627\u0631\u0639...)", value: form.address, onChange: (e) => set('address', e.target.value) }),
            React.createElement("div", { style: { display: 'flex', gap: '10px', marginBottom: '10px' } },
                React.createElement("label", { style: { flex: 1, border: '1px solid #ccc', borderRadius: '8px', padding: '10px', background: form.delivery === 'home' ? '#dcfce7' : '#fff' } },
                    React.createElement("input", { type: "radio", name: "delivery", checked: form.delivery === 'home', onChange: () => set('delivery', 'home') }),
                    " \u062A\u0648\u0635\u064A\u0644 \u0644\u0644\u0645\u0646\u0632\u0644 \u2014 600 \u062F.\u062C"),
                React.createElement("label", { style: { flex: 1, border: '1px solid #ccc', borderRadius: '8px', padding: '10px', background: form.delivery === 'office' ? '#dcfce7' : '#fff' } },
                    React.createElement("input", { type: "radio", name: "delivery", checked: form.delivery === 'office', onChange: () => set('delivery', 'office') }),
                    " \u062A\u0648\u0635\u064A\u0644 \u0644\u0644\u0645\u0643\u062A\u0628 \u2014 400 \u062F.\u062C")),
            React.createElement("label", null,
                "\u0627\u0644\u0643\u0645\u064A\u0629",
                React.createElement("input", { style: input, type: "number", min: "1", max: "20", value: form.qty, onChange: (e) => set('qty', Math.max(1, parseInt(e.target.value) || 1)) })),
            React.createElement("input", { style: input, placeholder: "\u0645\u0644\u0627\u062D\u0638\u0629 (\u0627\u062E\u062A\u064A\u0627\u0631\u064A)", value: form.note, onChange: (e) => set('note', e.target.value) }),
            React.createElement("div", { style: { background: '#fff', borderRadius: '8px', padding: '12px', marginBottom: '12px', lineHeight: '1.9' } },
                React.createElement("div", null,
                    "\u0633\u0639\u0631 \u0627\u0644\u0645\u0646\u062A\u062C: ",
                    price.toFixed(2),
                    " \u062F.\u062C \u00D7 ",
                    form.qty),
                React.createElement("div", null,
                    "\u0627\u0644\u062A\u0648\u0635\u064A\u0644: ",
                    fee,
                    " \u062F.\u062C"),
                React.createElement("div", { style: { fontWeight: 'bold', fontSize: '18px' } },
                    "\u0627\u0644\u0645\u062C\u0645\u0648\u0639 \u0639\u0646\u062F \u0627\u0644\u0627\u0633\u062A\u0644\u0627\u0645: ",
                    total.toFixed(2),
                    " \u062F.\u062C")),
            state && React.createElement("p", { style: { color: '#b91c1c', marginBottom: '10px' } }, state),
            React.createElement("button", { type: "submit", style: { width: '100%', padding: '14px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer' } }, "\u062A\u0623\u0643\u064A\u062F \u0627\u0644\u0637\u0644\u0628")))));
}
export const layout = { areaId: 'productPageMiddleRight', sortOrder: 40 };
//# sourceMappingURL=CodForm.js.map