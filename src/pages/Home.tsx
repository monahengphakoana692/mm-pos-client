import { useEffect, useState } from "react";
import api from "../services/api";

function Home() {

    const [message, setMessage] = useState("Loading...");

    useEffect(() => {

        api.get("/health")
            .then((response) => {

                setMessage(response.data.message);

            })
            .catch(() => {

                setMessage("Cannot connect to backend.");

            });

    }, []);

    return (

        <div>

            <h1>MM POS</h1>

            <h2>{message}</h2>

        </div>

    );

}

export default Home;