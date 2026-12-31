import { ContactLinks } from '../ContactLinks/ContactLinks'
import { Modal } from '../Modal/Modal'
import './Contact.css'

export function Contact({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Contact" header={<span className="eyebrow">Contact</span>} onClose={onClose}>
      <div className="contact">
        <h2 className="display-type">Get in touch.</h2>
        <ContactLinks />
      </div>
    </Modal>
  )
}
