import React, { useEffect, useState, useRef } from "react";

import "./index.css";
import BasicEthWallet from "../wallet/BasicEthWallet";

import AppLogo from "../../assets/images/logo.png"

function Header() {
    const [showWallet, setShowWallet] = useState(false);

    const toggleWallet = (e) => {
        e.preventDefault();
        setShowWallet(!showWallet);
    };

    return (
        <div className="container">
            <nav className="navbar navbar-expand-lg navbar-light bg-light">
                <a className="navbar-brand" href="/">
                    <img src={AppLogo} alt="App Logo" />
                </a>
                <button 
                    className="navbar-toggler" 
                    type="button" 
                    data-toggle="collapse" 
                    data-target="#navbarSupportedContent" 
                    aria-controls="navbarSupportedContent" 
                    aria-expanded="false" 
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>
                <div className="collapse navbar-collapse" id="navbarSupportedContent">
                    <ul className="navbar-nav ml-auto">
                        <li className="nav-item">
                            <a className="nav-link" href="/">Home</a>
                        </li>
                        <li className="nav-item">
                            <a className="nav-link" href="services">Services</a>
                        </li>
                        <li className="nav-item">
                            <a className="nav-link" href="about">About</a>
                        </li>
                        <li className="nav-item">
                            <a className="nav-link" href="features">Features</a>
                        </li>
                        <li className="nav-item">
                            <a className="nav-link" href="team">Team</a>
                        </li>
                        <li className="nav-item">
                            <a className="nav-link" href="blog">Blog</a>
                        </li>
                        <li className="nav-item">
                            <a className="nav-link" href="contact">Contact</a>
                        </li>
                        <li className="nav-item">
                            <a className="nav-link" href="#" onClick={toggleWallet}>Wallet</a>
                        </li>
                    </ul>
                    <form className="form-inline my-2 my-lg-0">
                        <div className="search_bt">
                            <a href="#"><i className="fa fa-search" aria-hidden="true"></i></a>
                        </div>
                    </form>
               </div>
            </nav>
            
            {/* Wallet Modal/Overlay */}
            {showWallet && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        position: 'relative',
                        maxWidth: '90%',
                        maxHeight: '90%',
                        overflow: 'auto'
                    }}>
                        <button 
                            onClick={toggleWallet}
                            style={{
                                position: 'absolute',
                                top: '10px',
                                right: '10px',
                                background: '#fff',
                                border: 'none',
                                borderRadius: '50%',
                                width: '30px',
                                height: '30px',
                                cursor: 'pointer',
                                zIndex: 1001,
                                fontSize: '18px',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                            }}
                        >
                            ×
                        </button>
                        <BasicEthWallet />
                    </div>
                </div>
            )}
         </div>
    );
}


export default Header;