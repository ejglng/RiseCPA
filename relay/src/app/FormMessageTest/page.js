import FormMessage from "../../components/FormMessage/FormMessage";

export default function FormMessageTest() {

    return (
        <div>

            <FormMessage variant="error">
                Incorrect email or password.
            </FormMessage>

            <FormMessage variant="success">
                Your account has been created successfully.
            </FormMessage>

            <FormMessage variant="warning">
                Please complete all required fields.
            </FormMessage>

            <FormMessage variant="info">
                Please check your email.
            </FormMessage>

            {/* Variant Width fontsize */}
            <FormMessage
                variant="error"
                width="300px"
                fontSize="16px"
            >
                Something went wrong.
            </FormMessage>

            <FormMessage />

        </div>
    )
}