import { save, remove } from '../../../lib/admin-actions';

export const Ic = ({ n, style }) => <i className={'fa-solid fa-' + n} style={style}></i>;

// Form yang memanggil handler "page.action" di lib/admin-actions.js
export function Form({ h, id, upload, children, style }) {
  return (
    <form id={id} action={save} method="POST" encType={upload ? 'multipart/form-data' : undefined} style={style}>
      <input type="hidden" name="_h" value={h} />
      {children}
    </form>
  );
}

// Satu field form: input / textarea / select / file
export function F({ l, n, t = 'text', v, ph, req, rows, opts, id, style, children, ...rest }) {
  const c = 'form-control';
  let el;
  if (rows) el = <textarea name={n} id={id} className={c} rows={rows} placeholder={ph} required={req} defaultValue={v ?? ''} {...rest} />;
  else if (opts) el = <select name={n} id={id} className={c} defaultValue={v} required={req} {...rest}>{opts.map(([ov, ol]) => <option key={ov} value={ov}>{ol}</option>)}</select>;
  else if (t === 'file') el = <input type="file" name={n} id={id} className={c} accept="image/*" required={req} {...rest} />;
  else el = <input type={t} name={n} id={id} className={c} placeholder={ph} required={req} {...(v !== undefined ? { defaultValue: v ?? '' } : {})} {...rest} />;
  return (
    <div className="form-group" style={style}>
      {l && <label className="form-label">{children}{l}</label>}
      {el}
    </div>
  );
}

export const Row = ({ children, style }) => <div className="form-row" style={style}>{children}</div>;

export function Modal({ id, title, icon = 'plus-circle', children, h, upload, submit, submitIcon = 'plus' }) {
  return (
    <div className="admin-modal-overlay" id={id}>
      <div className="admin-modal">
        <div className="admin-modal-header">
          <h3><Ic n={icon} style={{ color: 'var(--admin-accent)' }} /> {title}</h3>
          <button type="button" className="admin-modal-close" data-close={id}><Ic n="xmark" /></button>
        </div>
        <div className="admin-modal-body">
          <Form h={h} upload={upload}>
            {children}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button type="button" className="btn btn-secondary" data-close={id}>Batal</button>
              <button type="submit" className="btn btn-primary"><Ic n={submitIcon} /> {submit}</button>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
}

// Tombol hapus: submit form induk ke server action `remove` (tanpa validasi field lain)
export function Del({ page, id, msg, style }) {
  return (
    <button type="submit" formAction={remove} formNoValidate name="del" value={`${page}:${id}`} className="btn btn-danger btn-sm" style={style} data-confirm={msg}>
      <Ic n="trash" />
    </button>
  );
}

export const TopBtns = ({ modal, addLabel, form, saveLabel }) => (
  <>
    {modal && <button type="button" className={'btn btn-sm ' + (form ? 'btn-secondary' : 'btn-primary')} data-open={modal}><Ic n="plus" /> {addLabel}</button>}
    {form && <button type="submit" form={form} className="btn btn-primary btn-sm"><Ic n="floppy-disk" /> {saveLabel}</button>}
  </>
);

export const Card = ({ icon, title, sub, children, style }) => (
  <div className="admin-card" style={style}>
    {title && (
      <div className="admin-card-header">
        <div>
          <h2 className="admin-card-title"><Ic n={icon} style={{ color: 'var(--admin-accent)' }} /> {title}</h2>
          {sub && <p className="admin-card-subtitle">{sub}</p>}
        </div>
      </div>
    )}
    {children}
  </div>
);

// Header kartu item: badge kiri + tombol hapus kanan
export const Head = ({ icon, label, page, id, msg }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
    <span style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--admin-accent)' }}>{icon && <Ic n={icon} />} {label}</span>
    <Del page={page} id={id} msg={msg} />
  </div>
);
