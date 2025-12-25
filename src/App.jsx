import React, { useEffect, useMemo, useRef, useState } from "react";

/**
 * Recovero Demo Prototype (Investor-ready)
 * - Customer flow: login -> request -> estimate -> dispatch -> tracking -> complete
 * - Partner flow: partner dashboard -> accept -> status -> complete
 */

const PAGES = {
    LANDING: "LANDING",
    LOGIN: "LOGIN",
    CUSTOMER_HOME: "CUSTOMER_HOME",
    REQUEST: "REQUEST",
    ESTIMATE: "ESTIMATE",
    DISPATCH: "DISPATCH",
    TRACKING: "TRACKING",
    COMPLETE: "COMPLETE",
    PARTNER_LOGIN: "PARTNER_LOGIN",
    PARTNER_DASH: "PARTNER_DASH",
    PARTNER_JOB: "PARTNER_JOB",
};

const fakeUser = { name: "Mubasher", city: "Dubai, UAE" };

function money(aed) {
    return `AED ${aed.toFixed(0)}`;
}

function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
}

export default function App() {
    const [page, setPage] = useState(PAGES.LANDING);

    // customer state
    const [phone, setPhone] = useState("");
    const [otp, setOtp] = useState("");
    const [vehicle, setVehicle] = useState("SUV");
    const [issue, setIssue] = useState("Engine not starting");
    const [pickup, setPickup] = useState("Sheikh Zayed Rd, Dubai");
    const [destination, setDestination] = useState("Garage – Al Quoz");
    const [payMethod, setPayMethod] = useState("Card");
    const [eta, setEta] = useState(9);
    const [price, setPrice] = useState(250);
    const [driver, setDriver] = useState({ name: "Ahmed", rating: 4.8, truck: "Flatbed" });

    // partner state
    const [partnerPhone, setPartnerPhone] = useState("");
    const [partnerOtp, setPartnerOtp] = useState("");
    const [jobStatus, setJobStatus] = useState("New"); // New -> Accepted -> Arrived -> Loaded -> Completed

    // tracking simulation
    const [truckPos, setTruckPos] = useState({ x: 18, y: 68 });
    const tickRef = useRef(null);

    const estimate = useMemo(() => {
        // simple “pricing engine” mock
        const base = 180;
        const vehicleFactor = vehicle === "SUV" ? 40 : vehicle === "Sedan" ? 20 : 60;
        const issueFactor = issue.includes("Accident") ? 80 : 30;
        const distanceFactor = destination.includes("Abu Dhabi") ? 120 : 30;
        const total = base + vehicleFactor + issueFactor + distanceFactor;
        return Math.min(Math.max(total, 180), 520);
    }, [vehicle, issue, destination]);

    async function startDispatch() {
        setPrice(estimate);
        setEta(9);
        setPage(PAGES.DISPATCH);
        await sleep(1200);
        setPage(PAGES.TRACKING);
    }

    function startTrackingAnim() {
        clearInterval(tickRef.current);
        tickRef.current = setInterval(() => {
            setTruckPos((p) => {
                // move “truck” towards pin area
                const nx = Math.min(p.x + 4, 54);
                const ny = Math.max(p.y - 3, 48);
                return { x: nx, y: ny };
            });
            setEta((e) => Math.max(e - 1, 2));
        }, 900);
    }

    useEffect(() => {
        if (page === PAGES.TRACKING) startTrackingAnim();
        return () => clearInterval(tickRef.current);
    }, [page]);

    function resetAll() {
        setPhone(""); setOtp("");
        setVehicle("SUV"); setIssue("Engine not starting");
        setPickup("Sheikh Zayed Rd, Dubai");
        setDestination("Garage – Al Quoz");
        setPayMethod("Card");
        setEta(9);
        setPrice(250);
        setTruckPos({ x: 18, y: 68 });
        setJobStatus("New");
        setPage(PAGES.LANDING);
    }

    return (

        <div className="container">
            <div className="phone-shell">
                <div className="phone-bezel">
                    <div className="phone-notch" />
                    <div className="phone-status">
                        <span>RECOVERO</span>
                        <span>5G  ▮▮▮  🔋</span>
                    </div>
                    <div className="app">
                        {page === PAGES.LANDING && (
                            <Landing
                                onCustomer={() => setPage(PAGES.LOGIN)}
                                onPartner={() => setPage(PAGES.PARTNER_LOGIN)}
                            />
                        )}

                        {page === PAGES.LOGIN && (
                            <Login
                                title="Customer Login"
                                phone={phone}
                                setPhone={setPhone}
                                otp={otp}
                                setOtp={setOtp}
                                onBack={() => setPage(PAGES.LANDING)}
                                onNext={() => setPage(PAGES.CUSTOMER_HOME)}
                            />
                        )}

                        {page === PAGES.CUSTOMER_HOME && (
                            <CustomerHome
                                user={fakeUser}
                                onRequest={() => setPage(PAGES.REQUEST)}
                                onReset={resetAll}
                            />
                        )}

                        {page === PAGES.REQUEST && (
                            <Request
                                pickup={pickup}
                                setPickup={setPickup}
                                destination={destination}
                                setDestination={setDestination}
                                vehicle={vehicle}
                                setVehicle={setVehicle}
                                issue={issue}
                                setIssue={setIssue}
                                onBack={() => setPage(PAGES.CUSTOMER_HOME)}
                                onNext={() => setPage(PAGES.ESTIMATE)}
                            />
                        )}

                        {page === PAGES.ESTIMATE && (
                            <Estimate
                                pickup={pickup}
                                destination={destination}
                                vehicle={vehicle}
                                issue={issue}
                                payMethod={payMethod}
                                setPayMethod={setPayMethod}
                                estimate={estimate}
                                onBack={() => setPage(PAGES.REQUEST)}
                                onConfirm={startDispatch}
                            />
                        )}

                        {page === PAGES.DISPATCH && (
                            <Dispatch eta={eta} onCancel={() => setPage(PAGES.ESTIMATE)} />
                        )}

                        {page === PAGES.TRACKING && (
                            <Tracking
                                pickup={pickup}
                                destination={destination}
                                eta={eta}
                                price={price}
                                driver={driver}
                                truckPos={truckPos}
                                onComplete={() => setPage(PAGES.COMPLETE)}
                            />
                        )}

                        {page === PAGES.COMPLETE && (
                            <Complete
                                price={price}
                                onDone={() => setPage(PAGES.CUSTOMER_HOME)}
                            />
                        )}

                        {page === PAGES.PARTNER_LOGIN && (
                            <Login
                                title="Partner Login"
                                phone={partnerPhone}
                                setPhone={setPartnerPhone}
                                otp={partnerOtp}
                                setOtp={setPartnerOtp}
                                onBack={() => setPage(PAGES.LANDING)}
                                onNext={() => setPage(PAGES.PARTNER_DASH)}
                            />
                        )}

                        {page === PAGES.PARTNER_DASH && (
                            <PartnerDash
                                jobStatus={jobStatus}
                                onAccept={() => { setJobStatus("Accepted"); setPage(PAGES.PARTNER_JOB); }}
                                onLogout={() => setPage(PAGES.LANDING)}
                            />
                        )}

                        {page === PAGES.PARTNER_JOB && (
                            <PartnerJob
                                jobStatus={jobStatus}
                                setJobStatus={setJobStatus}
                                onBack={() => setPage(PAGES.PARTNER_DASH)}
                                onComplete={() => { setJobStatus("Completed"); setPage(PAGES.PARTNER_DASH); }}
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function Landing({ onCustomer, onPartner }) {
    return (
        <div className="grid grid-2">
            <div className="card">
                <div className="h1">RECOVERO</div>
                <div className="muted">Recovery. On Demand.</div>
                <div className="hr" />
                <div className="row">
                    <span className="badge">🇦🇪 UAE-first</span>
                    <span className="badge">📍 Live tracking</span>
                    <span className="badge">💳 Digital payments</span>
                </div>
                <div style={{ height: 16 }} />
                <button className="btn" onClick={onCustomer}>Enter Customer Demo</button>
                <button className="btn2" onClick={onPartner}>Enter Partner Demo</button>
                <div style={{ height: 10 }} />
                <div className="small">
                    Tip: Use this in investor meetings. It’s fully clickable and simulates dispatch + tracking.
                </div>
            </div>

            <div className="card">
                <div className="h2">Demo Script (30s)</div>
                <div className="small">
                    “When a car breaks down in UAE, it’s still phone calls and uncertainty. Recovero brings Uber-like recovery:
                    request, transparent price, live tracking, and verified partners.”
                </div>
                <div className="hr" />
                <div className="grid">
                    <div className="kpi"><div className="v">9 min</div><div className="l">Typical ETA (demo)</div></div>
                    <div className="kpi"><div className="v">AED 180–520</div><div className="l">Dynamic estimate (demo)</div></div>
                </div>
            </div>
        </div>
    );
}

function Login({ title, phone, setPhone, otp, setOtp, onBack, onNext }) {
    const canNext = phone.trim().length >= 6 && otp.trim().length >= 4;
    return (
        <div className="card" style={{ maxWidth: 520, margin: "0 auto" }}>
            <div className="h2">{title}</div>
            <div className="muted">Mock OTP demo (use any values)</div>
            <div style={{ height: 14 }} />
            <div className="small">Phone</div>
            <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+971..." />
            <div style={{ height: 12 }} />
            <div className="small">OTP</div>
            <input className="input" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="1234" />
            <div style={{ height: 14 }} />
            <div className="row">
                <button className="btn2" onClick={onBack}>Back</button>
                <button className="btn" disabled={!canNext} onClick={onNext}>Continue</button>
            </div>
        </div>
    );
}

function CustomerHome({ user, onRequest, onReset }) {
    return (
        <div className="grid grid-2">
            <div className="card">
                <div className="h2">Hi, {user.name} 👋</div>
                <div className="muted">{user.city}</div>
                <div style={{ height: 14 }} />
                <div className="map">
                    <div className="pin" />
                    <div style={{ opacity: .85 }}>📍 Your live location</div>
                </div>
                <button className="btn" onClick={onRequest}>🚨 Request Recovery</button>
                <button className="btn2" onClick={onReset}>Reset Demo</button>
            </div>

            <div className="card">
                <div className="h2">Quick Actions</div>
                <div className="small">MVP can expand later into battery, tyre, minor roadside fixes.</div>
                <div className="hr" />
                <div className="grid">
                    <div className="kpi"><div className="v">Verified</div><div className="l">Partners & drivers</div></div>
                    <div className="kpi"><div className="v">Tracking</div><div className="l">ETA + live location</div></div>
                    <div className="kpi"><div className="v">Transparent</div><div className="l">Upfront estimate</div></div>
                </div>
            </div>
        </div>
    );
}

function Request({ pickup, setPickup, destination, setDestination, vehicle, setVehicle, issue, setIssue, onBack, onNext }) {
    return (
        <div className="grid grid-2">
            <div className="card">
                <div className="h2">Request Recovery</div>
                <div className="muted">Confirm details to get an instant estimate.</div>
                <div style={{ height: 12 }} />

                <div className="small">Pickup Location</div>
                <input className="input" value={pickup} onChange={(e) => setPickup(e.target.value)} />
                <div style={{ height: 10 }} />

                <div className="small">Destination</div>
                <input className="input" value={destination} onChange={(e) => setDestination(e.target.value)} />
                <div style={{ height: 10 }} />

                <div className="row">
                    <div style={{ flex: 1 }}>
                        <div className="small">Vehicle</div>
                        <select value={vehicle} onChange={(e) => setVehicle(e.target.value)}>
                            <option>Sedan</option>
                            <option>SUV</option>
                            <option>Pickup</option>
                            <option>Supercar</option>
                        </select>
                    </div>
                    <div style={{ flex: 1 }}>
                        <div className="small">Issue</div>
                        <select value={issue} onChange={(e) => setIssue(e.target.value)}>
                            <option>Engine not starting</option>
                            <option>Battery dead</option>
                            <option>Tyre puncture</option>
                            <option>Accident recovery</option>
                        </select>
                    </div>
                </div>

                <div style={{ height: 14 }} />
                <div className="row">
                    <button className="btn2" onClick={onBack}>Back</button>
                    <button className="btn" onClick={onNext}>Get Estimate</button>
                </div>
            </div>

            <div className="card">
                <div className="h2">Why this matters</div>
                <div className="small">
                    In a breakdown moment, users want certainty: price, ETA, and verified help.
                    This screen removes calls and negotiations.
                </div>
                <div className="hr" />
                <span className="badge">📍 Auto-location</span>{" "}
                <span className="badge">💰 Upfront pricing</span>{" "}
                <span className="badge">🛡 Verified help</span>
            </div>
        </div>
    );
}

function Estimate({ pickup, destination, vehicle, issue, payMethod, setPayMethod, estimate, onBack, onConfirm }) {
    return (
        <div className="grid grid-2">
            <div className="card">
                <div className="h2">Price Estimate</div>
                <div className="muted">Transparent pricing before dispatch.</div>
                <div className="hr" />

                <div className="spread">
                    <div className="small">Pickup</div>
                    <div>{pickup}</div>
                </div>
                <div className="spread">
                    <div className="small">Destination</div>
                    <div>{destination}</div>
                </div>
                <div className="spread">
                    <div className="small">Vehicle</div>
                    <div>{vehicle}</div>
                </div>
                <div className="spread">
                    <div className="small">Issue</div>
                    <div>{issue}</div>
                </div>

                <div className="hr" />

                <div className="kpi">
                    <div className="v">{money(estimate)}</div>
                    <div className="l">Estimated total (demo)</div>
                </div>

                <div style={{ height: 12 }} />
                <div className="small">Payment Method</div>
                <div className="row" style={{ marginTop: 8 }}>
                    <button className={payMethod === "Card" ? "btn" : "btn2"} onClick={() => setPayMethod("Card")}>Card</button>
                    <button className={payMethod === "Cash" ? "btn" : "btn2"} onClick={() => setPayMethod("Cash")}>Cash</button>
                </div>

                <div style={{ height: 14 }} />
                <div className="row">
                    <button className="btn2" onClick={onBack}>Back</button>
                    <button className="btn" onClick={onConfirm}>Confirm & Find Truck</button>
                </div>
            </div>

            <div className="card">
                <div className="h2">Investor note</div>
                <div className="small">
                    This is where trust is won: upfront estimate + payment method + clear confirmation.
                    It reduces disputes and increases conversion.
                </div>
                <div className="hr" />
                <span className="badge">✅ Transparency</span>{" "}
                <span className="badge">⚡ Fast dispatch</span>
            </div>
        </div>
    );
}

function Dispatch({ eta, onCancel }) {
    return (
        <div className="card" style={{ maxWidth: 640, margin: "0 auto" }}>
            <div className="h2">Finding a nearby recovery truck…</div>
            <div className="muted">Dispatching to the closest verified partner.</div>
            <div style={{ height: 14 }} />
            <div className="kpi">
                <div className="v">~{eta} mins</div>
                <div className="l">Estimated arrival</div>
            </div>
            <div style={{ height: 14 }} />
            <button className="btn2" onClick={onCancel}>Cancel</button>
        </div>
    );
}

function Tracking({ pickup, destination, eta, price, driver, truckPos, onComplete }) {
    return (
        <div className="grid grid-2">
            <div className="card">
                <div className="h2">Driver on the way</div>
                <div className="muted">Live tracking simulation</div>
                <div style={{ height: 12 }} />

                <div className="map" style={{ ["--x"]: `${truckPos.x}%`, ["--y"]: `${truckPos.y}%` }}>
                    <div className="pin" />
                    <div className="truck" />
                    <div style={{ position: "absolute", bottom: 14, left: 14, right: 14, display: "flex", justifyContent: "space-between", fontSize: 13, color: "rgba(255,255,255,.85)" }}>
                        <span>Pickup: {pickup}</span>
                        <span>ETA: {eta}m</span>
                    </div>
                </div>

                <div className="row">
                    <span className="badge">👨 {driver.name}</span>
                    <span className="badge">⭐ {driver.rating}</span>
                    <span className="badge">🚚 {driver.truck}</span>
                </div>

                <div className="hr" />
                <div className="spread">
                    <div className="small">Destination</div>
                    <div>{destination}</div>
                </div>
                <div className="spread">
                    <div className="small">Price</div>
                    <div>{money(price)}</div>
                </div>

                <div style={{ height: 14 }} />
                <button className="btn" onClick={onComplete}>Simulate Job Completed</button>
            </div>

            <div className="card">
                <div className="h2">Why tracking matters</div>
                <div className="small">
                    In breakdown moments, anxiety is high. Tracking reduces cancellations and improves trust.
                    This is a key differentiator vs call-based recovery.
                </div>
                <div className="hr" />
                <span className="badge">📉 Fewer disputes</span>{" "}
                <span className="badge">📈 Higher conversion</span>{" "}
                <span className="badge">🤝 Better retention</span>
            </div>
        </div>
    );
}

function Complete({ price, onDone }) {
    const [rating, setRating] = useState(5);
    return (
        <div className="card" style={{ maxWidth: 640, margin: "0 auto" }}>
            <div className="h2">Recovery Completed ✅</div>
            <div className="muted">Invoice & rating (demo)</div>
            <div className="hr" />
            <div className="spread">
                <div className="small">Total Paid</div>
                <div style={{ fontWeight: 900 }}>{money(price)}</div>
            </div>
            <div style={{ height: 12 }} />
            <div className="small">Rate your experience</div>
            <div className="row" style={{ marginTop: 8 }}>
                {[1, 2, 3, 4, 5].map(n => (
                    <button key={n} className={rating === n ? "btn" : "btn2"} onClick={() => setRating(n)}>
                        {"⭐".repeat(n)}
                    </button>
                ))}
            </div>
            <div style={{ height: 14 }} />
            <button className="btn" onClick={onDone}>Back to Home</button>
        </div>
    );
}

function PartnerDash({ jobStatus, onAccept, onLogout }) {
    return (
        <div className="grid grid-2">
            <div className="card">
                <div className="h2">Partner Dashboard</div>
                <div className="muted">Recovery Fleet / Garage view</div>
                <div className="hr" />

                <div className="kpi">
                    <div className="v">New Job</div>
                    <div className="l">Pickup: Dubai Marina • Drop: Al Quoz Garage</div>
                </div>
                <div style={{ height: 12 }} />
                <div className="row">
                    <span className="badge">Status: {jobStatus}</span>
                    <span className="badge">Payout: AED 170</span>
                    <span className="badge">Distance: 6 km</span>
                </div>

                <div style={{ height: 14 }} />
                <button className="btn" onClick={onAccept}>Accept Job</button>
                <button className="btn2" onClick={onLogout}>Logout</button>
            </div>

            <div className="card">
                <div className="h2">Partner benefit</div>
                <div className="small">
                    Recovero increases job flow and reduces idle time with digital dispatch and faster payouts.
                    This is the supply-side engine of the marketplace.
                </div>
                <div className="hr" />
                <span className="badge">📲 Digital dispatch</span>{" "}
                <span className="badge">💸 Faster payouts</span>{" "}
                <span className="badge">📈 Higher utilization</span>
            </div>
        </div>
    );
}

function PartnerJob({ jobStatus, setJobStatus, onBack, onComplete }) {
    const steps = [
        { key: "Accepted", label: "Accepted" },
        { key: "Arrived", label: "Arrived" },
        { key: "Loaded", label: "Vehicle Loaded" },
    ];

    function next() {
        if (jobStatus === "Accepted") setJobStatus("Arrived");
        else if (jobStatus === "Arrived") setJobStatus("Loaded");
        else if (jobStatus === "Loaded") onComplete();
    }

    const btnLabel =
        jobStatus === "Accepted" ? "Mark Arrived" :
            jobStatus === "Arrived" ? "Mark Vehicle Loaded" :
                jobStatus === "Loaded" ? "Complete Job" : "Next";

    return (
        <div className="card" style={{ maxWidth: 820, margin: "0 auto" }}>
            <div className="spread">
                <div>
                    <div className="h2">Active Job</div>
                    <div className="muted">Pickup: Dubai Marina • Drop: Al Quoz Garage</div>
                </div>
                <span className="badge">Status: {jobStatus}</span>
            </div>

            <div className="hr" />

            <div className="row">
                {steps.map(s => (
                    <span key={s.key} className="badge" style={{ opacity: jobStatus === s.key ? 1 : .6 }}>
                        {jobStatus === s.key ? "✅" : "⏳"} {s.label}
                    </span>
                ))}
            </div>

            <div style={{ height: 14 }} />
            <div className="map">
                <div style={{ opacity: .85 }}>🧭 Navigation (demo)</div>
            </div>

            <div className="row">
                <button className="btn2" onClick={onBack}>Back</button>
                <button className="btn" onClick={next}>{btnLabel}</button>
            </div>

            <div style={{ height: 10 }} />
            <div className="small">
                Demo note: This is where we’ll later add routing, proof of pickup, and payment confirmation.
            </div>
        </div>
    );
}
