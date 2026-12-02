"use client";

import { useState } from "react";
import Button from "../../components/Button/Button";

export default function ButtonTest() {

    const [count, setCount] = useState(0);

    function handleClick() {
        setCount(count + 1);
    }

    function handleSubmit(event) {
        event.preventDefault();
        console.log("Form submitted!");
    }

    return (
        <div>
            {/* Test Button */}
            <Button
                variant="primary"
                onClick={handleClick}
                fontSize="16px"
            >
                Clicked {count} times
            </Button>

            <form onSubmit={handleSubmit}>

                <Button
                    variant="primary"
                    type="submit"
                    width="200px"
                    fontSize="16px"
                >
                    Submit
                </Button>

            </form>

            {/* diferent status button*/}
            <Button 
                variant="primary"
                width="100px"
                fontSize="20px"    
            >
                Log in
            </Button>

            <Button 
                variant="secondary"
                width="100px"
            >
                Cancel
            </Button>

            <Button 
                variant="danger"
                width="100px"
            >
                Delete
            </Button>

            <Button 
                disabled={true}
                width="100px"
            >
                Submit
            </Button>

        </div>
    )
}