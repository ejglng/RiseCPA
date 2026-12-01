import Input from "../../components/Input/Input";

export default function InputTest() {

    return (
        <div>
           {/* Multiline Input */}
            <Input
                name="description"
                label="Description"
                placeholder="Enter document description"
                multiline={false}
                rows={4}
                width="300px"
            />

            {/* Multiline Input with custom rows */}
            <Input
                name="notes"
                label="Additional Notes"
                placeholder="Enter your notes"
                multiline={true}
                rows={6}
                width="400px"
            />

            {/* Multiline Input Error */}
            <Input
                name="comments"
                label="Comments"
                placeholder="Enter your comments"
                multiline={true}
                rows={3}
                width="300px"
                error="Please enter your comments."
            />

            {/* Disabled Multiline Input */}
            <Input
                name="disabled-description"
                label="Description"
                value="This description cannot be edited."
                multiline={true}
                rows={3}
                width="300px"
                disabled={true}
            />

        </div>
    )
}