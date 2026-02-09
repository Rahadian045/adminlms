import React from "react";

export default function Header({ dosen }) {
    return (
        <header className="bg-light p-3 shadow-sm">
            <div className="container d-flex justify-content-between">

                <h5 className="fw-bold text-purple">
                    LMS FKIP – Dashboard Dosen
                </h5>

                <div className="d-flex align-items-center gap-2">
                    <img
                        src={`/storage/${dosen.gambar}`}
                        style={{
                            width: 40,
                            height: 40,
                            borderRadius: "50%"
                        }}
                    />

                    <span>{dosen.nip}</span>
                </div>

            </div>
        </header>
    );
}
