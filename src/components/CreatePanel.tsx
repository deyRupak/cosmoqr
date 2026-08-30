type CreatePanelProps = {
    value: string;
    onChange: (value: string) => void;
};

function CreatePanel({
    value,
    onChange,
}: CreatePanelProps) {
    return (
        <div className="create-panel">
            <div className="input-shell">
                <span
                    className="input-symbol"
                    aria-hidden="true"
                >
                    ✦
                </span>

                <input
                    id="cosmo-input"
                    type="text"
                    value={value}
                    onChange={(event) =>
                        onChange(event.target.value)
                    }
                    placeholder="Paste a link or write something..."
                    aria-label="Content for your CosmoQR"
                />
            </div>
        </div>
    );
}

export default CreatePanel;