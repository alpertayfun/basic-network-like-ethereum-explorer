
import { useEffect, useState } from "react";

const rpcBaseDefault = import.meta.env.VITE_RPC_URL || "http://localhost:8545";

function Field({label, children}){
  return (
    <div style={{display:"grid", gap:6, marginBottom:12}}>
      <label style={{fontWeight:600}}>{label}</label>
      {children}
    </div>
  );
}

function Card({title, children}){
  return (
    <div style={{border:"1px solid #e5e7eb", borderRadius:12, padding:16, marginBottom:16, boxShadow:"0 1px 3px rgba(0,0,0,0.05)"}}>
      <div style={{fontSize:18, fontWeight:700, marginBottom:12}}>{title}</div>
      {children}
    </div>
  );
}

export default function App(){
  const [rpcBase, setRpcBase] = useState(rpcBaseDefault);
  const [latest, setLatest] = useState(null);
  const [height, setHeight] = useState("");
  const [block, setBlock] = useState(null);
  const [balanceAddr, setBalanceAddr] = useState("");
  const [balance, setBalance] = useState(null);
  const [fromPriv, setFromPriv] = useState("");
  const [toAddr, setToAddr] = useState("");
  const [value, setValue] = useState("0");
  const [sendRes, setSendRes] = useState(null);
  const [newAcc, setNewAcc] = useState(null);

  const jfetch = async (path, opts={}) => {
    const res = await fetch(`${rpcBase}${path}`, opts);
    if(!res.ok) throw new Error(await res.text());
    return await res.json();
  };

  const loadLatest = async () => {
    try{
      const data = await jfetch(`/latest`);
      setLatest(data);
    }catch(e){
      setLatest({error:String(e)});
    }
  };

  const fetchBlock = async () => {
    try{
      if(!height) return;
      const data = await jfetch(`/block/${height}`);
      setBlock(data);
    }catch(e){
      setBlock({error:String(e)});
    }
  };

  const fetchBalance = async () => {
    try{
      if(!balanceAddr) return;
      const data = await jfetch(`/balance/${balanceAddr}`);
      setBalance(data);
    }catch(e){
      setBalance({error:String(e)});
    }
  };

  const createAccount = async () => {
    try{
      const data = await jfetch(`/account/new`);
      setNewAcc(data);
    }catch(e){
      setNewAcc({error:String(e)});
    }
  };

  const sendTx = async () => {
    try{
      const data = await jfetch(`/send`, {
        method:"POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ fromPrivKey: fromPriv, to: toAddr, value })
      });
      setSendRes(data);
    }catch(e){
      setSendRes({error:String(e)});
    }
  };

  useEffect(()=>{ loadLatest(); }, [rpcBase]);

  return (
    <div style={{maxWidth:960, margin:"40px auto", padding:"0 16px", fontFamily:"Inter, ui-sans-serif, system-ui"}}>
      <h1 style={{fontSize:28, fontWeight:800, letterSpacing:-0.3, marginBottom:8}}>MiniChain Explorer (Vite)</h1>
      <p style={{color:"#555", marginBottom:24}}>Ethereum-benzeri özel ağ için hafif bir arayüz.</p>

      <Card title="Ağ Bağlantısı">
        <Field label="RPC URL">
          <input value={rpcBase} onChange={e=>setRpcBase(e.target.value)} placeholder="http://localhost:8545" style={{padding:10,border:"1px solid #ddd",borderRadius:8}}/>
        </Field>
        <button onClick={loadLatest} style={{padding:"10px 14px", borderRadius:8, border:"1px solid #ddd", cursor:"pointer"}}>Bağlan / Yenile</button>
      </Card>

      <Card title="Son Blok">
        <pre style={{whiteSpace:"pre-wrap"}}>{JSON.stringify(latest, null, 2)}</pre>
      </Card>

      <Card title="Blok Getir (Yükseklik)">
        <Field label="Yükseklik">
          <input value={height} onChange={e=>setHeight(e.target.value)} placeholder="1" style={{padding:10,border:"1px solid #ddd",borderRadius:8}}/>
        </Field>
        <button onClick={fetchBlock} style={{padding:"10px 14px", borderRadius:8, border:"1px solid #ddd", cursor:"pointer"}}>Getir</button>
        <pre style={{whiteSpace:"pre-wrap"}}>{JSON.stringify(block, null, 2)}</pre>
      </Card>

      <Card title="Bakiye Sorgu">
        <Field label="Adres">
          <input value={balanceAddr} onChange={e=>setBalanceAddr(e.target.value)} placeholder="0x..." style={{padding:10,border:"1px solid #ddd",borderRadius:8}}/>
        </Field>
        <button onClick={fetchBalance} style={{padding:"10px 14px", borderRadius:8, border:"1px solid #ddd", cursor:"pointer"}}>Sorgula</button>
        <pre style={{whiteSpace:"pre-wrap"}}>{JSON.stringify(balance, null, 2)}</pre>
      </Card>

      <Card title="Yeni Hesap Oluştur">
        <button onClick={createAccount} style={{padding:"10px 14px", borderRadius:8, border:"1px solid #ddd", cursor:"pointer"}}>Oluştur</button>
        <pre style={{whiteSpace:"pre-wrap"}}>{JSON.stringify(newAcc, null, 2)}</pre>
      </Card>

      <Card title="Transfer Gönder">
        <Field label="Gönderen Private Key">
          <input value={fromPriv} onChange={e=>setFromPriv(e.target.value)} placeholder="0x..." style={{padding:10,border:"1px solid #ddd",borderRadius:8, width:"100%"}}/>
        </Field>
        <Field label="Alıcı Adres">
          <input value={toAddr} onChange={e=>setToAddr(e.target.value)} placeholder="0x..." style={{padding:10,border:"1px solid #ddd",borderRadius:8}}/>
        </Field>
        <Field label="Değer (wei)">
          <input value={value} onChange={e=>setValue(e.target.value)} placeholder="1000000000000000000" style={{padding:10,border:"1px solid #ddd",borderRadius:8}}/>
        </Field>
        <button onClick={sendTx} style={{padding:"10px 14px", borderRadius:8, border:"1px solid #ddd", cursor:"pointer"}}>Gönder</button>
        <pre style={{whiteSpace:"pre-wrap"}}>{JSON.stringify(sendRes, null, 2)}</pre>
      </Card>

      <div style={{opacity:0.6, fontSize:12, marginTop:24}}>MiniChain Explorer — demo amaçlıdır.</div>
    </div>
  );
}
