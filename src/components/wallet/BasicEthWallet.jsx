import { useEffect, useState, useRef } from "react";
import Web3 from "web3";
import "./BasicEthWallet.css"; // import CSS file

export default function BasicEthWallet() {
  const [web3, setWeb3] = useState(null);
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState(null);
  const [networkId, setNetworkId] = useState(null);
  const [status, setStatus] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [toAddress, setToAddress] = useState("");
  const [amountEth, setAmountEth] = useState("0.01");
  const [txHash, setTxHash] = useState(null);
  const [error, setError] = useState(null);
  const web3Ref = useRef(null);

  const truncate = (addr) =>
    addr ? addr.slice(0, 6) + "..." + addr.slice(-4) : "";

  useEffect(() => {
    if (typeof window !== "undefined" && window.ethereum) {
      const w3 = new Web3(window.ethereum);
      web3Ref.current = w3;
      setWeb3(w3);

      window.ethereum.on?.("accountsChanged", handleAccountsChanged);
      window.ethereum.on?.("chainChanged", handleChainChanged);

      return () => {
        window.ethereum.removeListener?.("accountsChanged", handleAccountsChanged);
        window.ethereum.removeListener?.("chainChanged", handleChainChanged);
      };
    } else {
      setError("No injected Ethereum provider found. Install MetaMask.");
    }
  }, []);

  async function handleAccountsChanged(accounts) {
    if (!accounts || accounts.length === 0) {
      setAccount(null);
      setBalance(null);
    } else {
      const acc = Web3.utils.toChecksumAddress(accounts[0]);
      setAccount(acc);
      await fetchBalance(acc);
    }
  }

  async function handleChainChanged() {
    try {
      const nid = await web3Ref.current.eth.net.getId();
      setNetworkId(nid);
      if (account) await fetchBalance(account);
    } catch (err) {
      console.error("chainChanged error", err);
    }
  }

  async function connectWallet() {
    if (!web3Ref.current) {
      setError("No web3 provider available.");
      return;
    }
    setConnecting(true);
    setError(null);
    setStatus("Requesting account access...");
    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      await handleAccountsChanged(accounts);
      const nid = await web3Ref.current.eth.net.getId();
      setNetworkId(nid);
      setStatus("Connected");
    } catch (err) {
      setError(err.message || String(err));
      setStatus("");
    } finally {
      setConnecting(false);
    }
  }

  async function fetchBalance(acc) {
    try {
      const bal = await web3Ref.current.eth.getBalance(acc);
      const eth = web3Ref.current.utils.fromWei(bal, "ether");
      setBalance(eth);
    } catch (err) {
      setError("Failed to fetch balance: " + (err.message || err));
    }
  }

  async function refresh() {
    if (account) await fetchBalance(account);
  }

  async function sendEth(e) {
    e.preventDefault();
    setError(null);
    setTxHash(null);

    if (!web3Ref.current || !account) {
      setError("Connect wallet first.");
      return;
    }

    if (!Web3.utils.isAddress(toAddress)) {
      setError("Invalid recipient address");
      return;
    }

    let valueWei;
    try {
      valueWei = web3Ref.current.utils.toWei(amountEth.toString(), "ether");
    } catch {
      setError("Invalid amount");
      return;
    }

    const tx = { from: account, to: toAddress, value: valueWei };
    setStatus("Sending transaction...");

    try {
      await web3Ref.current.eth
        .sendTransaction(tx)
        .on("transactionHash", (hash) => {
          setTxHash(hash);
          setStatus("Transaction broadcast. Waiting for confirmation...");
        });

      setStatus("Transaction confirmed");
      await fetchBalance(account);
    } catch (err) {
      setError(err.message || String(err));
      setStatus("");
    }
  }

  async function signMessage() {
    if (!web3Ref.current || !account) {
      setError("Connect wallet first.");
      return;
    }
    try {
      const msg = "Hello from BasicEthWallet — " + new Date().toISOString();
      const signature = await web3Ref.current.eth.personal.sign(msg, account);
      setStatus("Message signed: " + signature.slice(0, 12) + "...");
    } catch (err) {
      setError(err.message || String(err));
    }
  }

  return (
    <div className="wallet-container">
      <h2 className="wallet-title">Basic ETH Wallet</h2>

      {/* Connect / account */}
      {!account ? (
        <button
          onClick={connectWallet}
          disabled={connecting}
          className="btn btn-primary"
        >
          {connecting ? "Connecting..." : "Connect Wallet"}
        </button>
      ) : (
        <div className="account-card">
          <div>
            <div className="small text-muted">Connected</div>
            <div className="mono">{truncate(account)}</div>
            <div className="tiny text-muted">Network ID: {networkId}</div>
          </div>
          <div className="text-right">
            <div className="balance">{balance ?? "..."} ETH</div>
            <button onClick={refresh} className="link">
              Refresh
            </button>
          </div>
        </div>
      )}

      {/* Send form */}
      <form onSubmit={sendEth} className="form">
        <label>
          <span>Recipient Address</span>
          <input
            value={toAddress}
            onChange={(e) => setToAddress(e.target.value)}
            placeholder="0x..."
          />
        </label>

        <label>
          <span>Amount (ETH)</span>
          <input
            value={amountEth}
            onChange={(e) => setAmountEth(e.target.value)}
          />
        </label>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            Send ETH
          </button>
        </div>
      </form>

      {/* Status / errors */}
      <div className="status">
        {status && <div><strong>Status:</strong> {status}</div>}
        {txHash && (
          <div>
            <strong>Tx:</strong>{" "}
            <a href={`https://etherscan.io/tx/${txHash}`} target="_blank" rel="noreferrer">
              {truncate(txHash)}
            </a>
          </div>
        )}
        {error && <div className="error">Error: {error}</div>}
      </div>
    </div>
  );
}
