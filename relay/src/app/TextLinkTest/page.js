import TextLink from "../../components/TextLink/TextLink";

export default function TextLinkTest() {

    return (
        <div>

            <TextLink>
                Forgot password?
            </TextLink>

            <TextLink fontWeight="600" fontSize="16px">
                Sign up
            </TextLink>

            {/* Text Link with icon */}
            <TextLink icon="/icons/arrow-up-right.svg">
                Need Help?
            </TextLink>

            <TextLink variant="secondary" fontSize="12px">
                Privacy Policy
            </TextLink>

            <TextLink variant="secondary" fontSize="12px">
                Terms of Use
            </TextLink>

        </div>
    )
}