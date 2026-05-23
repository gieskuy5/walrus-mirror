/// Walrus Mirror — Censorship-Proof Web Archive
/// 
/// Mints a ProofNFT for each archived webpage.
/// The NFT contains: original URL, Walrus blob IDs (HTML + screenshot),
/// SHA-256 hash of content, and on-chain timestamp.
module walrus_mirror::proof_nft {
    use std::string::String;
    use sui::event;

    // === Structs ===

    /// The ProofNFT — represents an immutable archive proof
    public struct ProofNFT has key, store {
        id: UID,
        /// Original URL that was archived
        url: String,
        /// Walrus blob ID for the HTML content
        html_blob_id: String,
        /// Walrus blob ID for the screenshot PNG
        screenshot_blob_id: String,
        /// SHA-256 hash of the original HTML content
        content_hash: String,
        /// Unix timestamp when archive was created
        archived_at: u64,
        /// AI-generated summary of the page (optional, can be empty)
        ai_summary: String,
    }

    // === Events ===

    /// Emitted when a new archive proof is minted
    public struct ArchiveCreated has copy, drop {
        proof_id: ID,
        url: String,
        html_blob_id: String,
        screenshot_blob_id: String,
        content_hash: String,
        archived_at: u64,
    }

    // === Public Functions ===

    /// Mint a new ProofNFT for an archived webpage
    public fun mint(
        url: String,
        html_blob_id: String,
        screenshot_blob_id: String,
        content_hash: String,
        archived_at: u64,
        ai_summary: String,
        ctx: &mut TxContext,
    ): ProofNFT {
        let nft = ProofNFT {
            id: object::new(ctx),
            url,
            html_blob_id,
            screenshot_blob_id,
            content_hash,
            archived_at,
            ai_summary,
        };

        event::emit(ArchiveCreated {
            proof_id: object::id(&nft),
            url: nft.url,
            html_blob_id: nft.html_blob_id,
            screenshot_blob_id: nft.screenshot_blob_id,
            content_hash: nft.content_hash,
            archived_at: nft.archived_at,
        });

        nft
    }

    /// Mint and transfer to sender in one call (entry function)
    entry fun archive(
        url: String,
        html_blob_id: String,
        screenshot_blob_id: String,
        content_hash: String,
        archived_at: u64,
        ai_summary: String,
        ctx: &mut TxContext,
    ) {
        let nft = mint(
            url,
            html_blob_id,
            screenshot_blob_id,
            content_hash,
            archived_at,
            ai_summary,
            ctx,
        );
        transfer::transfer(nft, ctx.sender());
    }

    // === View Functions ===

    public fun url(nft: &ProofNFT): &String { &nft.url }
    public fun html_blob_id(nft: &ProofNFT): &String { &nft.html_blob_id }
    public fun screenshot_blob_id(nft: &ProofNFT): &String { &nft.screenshot_blob_id }
    public fun content_hash(nft: &ProofNFT): &String { &nft.content_hash }
    public fun archived_at(nft: &ProofNFT): u64 { nft.archived_at }
    public fun ai_summary(nft: &ProofNFT): &String { &nft.ai_summary }
}
