pragma solidity ^0.8.28;

contract DocumentRegistry {
    struct Document {
        bytes32 fingerprint;
        address registrar;
        uint256 timestamp;
        bool exists;
    }
    address public immutable administrator;
    mapping(address => bool) public registrars;
    mapping(bytes32 => Document) private documents;
    event DocumentRegistered(bytes32 indexed key, bytes32 fingerprint, address indexed registrar);
    event RegistrarUpdated(address indexed registrar, bool authorized);

    constructor() {
        administrator = msg.sender;
        registrars[msg.sender] = true;
    }

    function authorizeRegistrar(address registrar) external {
        require(msg.sender == administrator, "Administrator required");
        require(registrar != address(0), "Invalid registrar");
        registrars[registrar] = true;
        emit RegistrarUpdated(registrar, true);
    }

    function revokeRegistrar(address registrar) external {
        require(msg.sender == administrator, "Administrator required");
        registrars[registrar] = false;
        emit RegistrarUpdated(registrar, false);
    }

    function registerDocument(bytes32 key, bytes32 fingerprint) external {
        require(registrars[msg.sender], "Registrar required");
        require(key != bytes32(0) && fingerprint != bytes32(0), "Empty key or fingerprint");
        require(!documents[key].exists, "Already registered");
        documents[key] = Document(fingerprint, msg.sender, block.timestamp, true);
        emit DocumentRegistered(key, fingerprint, msg.sender);
    }

    function getDocument(bytes32 key) external view returns (bytes32 fingerprint, address registrar, uint256 timestamp, bool exists) {
        Document memory document = documents[key];
        return (document.fingerprint, document.registrar, document.timestamp, document.exists);
    }

    function verifyDocument(bytes32 key, bytes32 fingerprint) external view returns (bool) {
        return documents[key].exists && documents[key].fingerprint == fingerprint;
    }
}
