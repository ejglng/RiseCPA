import Input from "../../components/Input/Input";

export default function InputTest() {

    return (
        <div>

            <Input
                type="text"
                name="fullname"
                label="Full name"
                placeholder="Enter your name"
                width="300px"
            />

            <Input
                type="email"
                name="email"
                label="Email address"
                placeholder="Enter your email"
                required={true}
                width="300px"
            />

            <Input
                type="password"
                name="password"
                label="Password"
                placeholder="Enter your password"
                width="300px"
            />

            <Input
                type="text"
                name="company"
                label="Company name"
                value="Rise CPA"
                disabled={true}
                width="300px"
            />

            <Input
                type="email"
                name="test-email"
                label="Email address"
                placeholder="Enter your email"
                error="Please enter a valid email address."
                width="300px"
            />

        </div>
    )
}