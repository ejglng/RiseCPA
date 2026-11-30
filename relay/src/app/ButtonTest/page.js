import Button from "../../components/Button/Button";

export default function ButtonTest() {

    return (
        <div>

            <Button 
                variant="primary"
                width="100px"    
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